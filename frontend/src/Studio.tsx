import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createJob, updateJob, type Job } from './api';
import { Drawing, type DrawingMode } from './Drawing';
import { cornerRate, geometry, issue, layoutDesign, layouts, lineAmount, materials, measure, money, profiles, readDesign, sinks, type Design } from './quote';

type Material = keyof typeof materials;

export function Studio({ job }: { job?: Job }) {
  const [customer, setCustomer] = useState(job?.customerName ?? '');
  const [material, setMaterial] = useState<Material>(job && Object.hasOwn(materials, job.material) ? job.material as Material : 'Quartz');
  const [design, setDesign] = useState(() => readDesign(job?.designJson));
  const [mode, setMode] = useState<DrawingMode>('edges');
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();
  const cache = useQueryClient();
  const problem = issue(design);
  const model = problem ? null : geometry(design);
  const save = useMutation({
    mutationFn: () => {
      const changes = { customerName: customer.trim() || 'Untitled quote', material, designJson: JSON.stringify(design) };
      return job ? updateJob({ ...job, ...changes }) : createJob(changes);
    },
    onSuccess: (result) => {
      cache.setQueryData(['jobs', result.id], result);
      void cache.invalidateQueries({ queryKey: ['jobs'] });
      if (!job) navigate(`/jobs/${result.id}`, { replace: true });
      else {
        setCustomer(result.customerName);
        setSaved(true);
      }
    },
  });

  function change(patch: Partial<Design>) {
    setSaved(false);
    save.reset();
    setDesign(current => ({ ...current, ...patch }));
  }

  function toggle(index: number) {
    if (save.isPending) return;
    const key = mode === 'edges' ? 'finished' : 'rounded';
    const values = design[key];
    change({ [key]: values.includes(index) ? values.filter(value => value !== index) : [...values, index] });
  }

  const lines = model ? [
    { name: material, calculation: `${measure(model.areaFeet)} sq ft × ${money(materials[material])}`, amount: lineAmount(model.areaFeet, materials[material]) },
    { name: `${design.profile} edge`, calculation: `${measure(model.edgeFeet)} lin ft × ${money(profiles[design.profile])}`, amount: lineAmount(model.edgeFeet, profiles[design.profile]) },
    { name: 'Rounded corners', calculation: `${model.rounded.length} × ${money(cornerRate)}`, amount: lineAmount(model.rounded.length, cornerRate) },
    { name: 'Sink cutout', calculation: design.sink === 'None' ? 'None selected' : design.sink, amount: sinks[design.sink] },
  ] : [];

  const field = (key: 'width' | 'height' | 'depth', label: string) => (
    <label>{label}<span className="unit-input">
      <input type="number" min="12" max="360" step="any" value={Number.isFinite(design[key]) ? design[key] : ''} onChange={e => change({ [key]: e.target.valueAsNumber })} />
      <span>in</span>
    </span></label>
  );

  return (
    <>
      <div className="page-head">
        <div>
          <div className="breadcrumbs"><Link to="/jobs">Jobs</Link><span>/</span>{job ? `Job ${job.id}` : 'New quote'}</div>
          <h1>{job?.customerName || 'Countertop studio'}</h1>
          <p>Draw the layout, choose the finishes, and price the job.</p>
        </div>
        <div className="save-area">
          {(saved || (job?.designJson && customer === job.customerName && material === job.material && JSON.stringify(design) === job.designJson)) && <span className="saved" role="status">Saved</span>}
          <button className="button primary" disabled={!!problem || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Saving…' : 'Save quote'}</button>
        </div>
      </div>
      {save.error && <p className="error banner" role="alert">{save.error.message}</p>}
      <fieldset className="workspace" disabled={save.isPending} aria-label="Quote editor">
        <aside className="panel setup">
          <section>
            <h2>Layout</h2>
            <div className="shape-options" aria-label="Countertop shape">
              {Object.entries(layouts).map(([key, item]) => <button key={key} className="shape-option" aria-pressed={design.shape === key} onClick={() => { if (design.shape !== key) change(layoutDesign(key as Design['shape'], design)); }}>
                <svg viewBox="0 0 44 30" aria-hidden="true"><path d={key === 'rectangle' ? 'M4 7H40V23H4Z' : key === 'l' ? 'M4 3H40V12H15V27H4Z' : 'M4 3H40V27H30V12H14V27H4Z'} /></svg>
                {item.label}
              </button>)}
            </div>
          </section>
          <section className="dimensions-form">
            <h2>Dimensions</h2>
            {field('width', 'Overall width')}
            {field('height', design.shape === 'rectangle' ? 'Overall depth' : 'Overall height')}
            {design.shape !== 'rectangle' && field('depth', 'Shared run depth')}
            {problem && <p className="error" role="alert">{problem}</p>}
          </section>
          <section>
            <h2>Job details</h2>
            <label>Customer or job name
              <input type="text" maxLength={100} placeholder="e.g. Taylor kitchen" value={customer} onChange={e => { setSaved(false); save.reset(); setCustomer(e.target.value); }} />
            </label>
          </section>
        </aside>
        <section className="panel drawing">
          <div className="drawing-head"><div><h2>Countertop plan</h2><p>Top view · Dimensions in inches</p></div><span className="shape-tag">{layouts[design.shape].label}</span></div>
          {model ? <Drawing design={design} model={model} mode={mode} onToggle={toggle} /> : <div className="blueprint empty-plan">Update the dimensions to draw a valid plan.</div>}
          <div className="drawing-tools">
            <div className="tool-row">
              <div className="segment" aria-label="Plan editing mode">
                <button aria-pressed={mode === 'edges'} onClick={() => setMode('edges')}>Edges</button>
                <button aria-pressed={mode === 'corners'} onClick={() => setMode('corners')}>Corners</button>
              </div>
              <span className="legend"><i />{mode === 'edges' ? 'Finished edge' : 'Rounded corner'}</span>
            </div>
            <p className="tool-help">{mode === 'edges' ? 'Select the sides that need a finished edge.' : 'Select outside corners to give them a 3-inch radius.'}</p>
            {model && <div className="plan-options">
              {mode === 'edges' ? model.edges.map(({ index, length }) => <button key={index} aria-pressed={design.finished.includes(index)} aria-label={`Edge ${index + 1}, ${measure(length)} inches`} onClick={() => toggle(index)}><b>{index + 1}</b>{measure(length)}″</button>)
                : model.corners.filter(c => c.outside).map(({ index }) => <button key={index} aria-pressed={design.rounded.includes(index)} onClick={() => toggle(index)}>Corner {index + 1}</button>)}
            </div>}
          </div>
        </section>
        <aside className="panel pricing">
          <div className="estimate">
            <h2>Live estimate</h2>
            <div className="total" aria-live="polite">{model ? money(lines.reduce((sum, line) => sum + line.amount, 0)) : '—'}</div>
            <p>{model ? `${measure(model.areaFeet)} sq ft · ${measure(model.edgeFeet)} lin ft finished` : 'Waiting for valid dimensions'}</p>
          </div>
          <div className="finish-fields">
            <label>Material<select value={material} onChange={e => { setSaved(false); save.reset(); setMaterial(e.target.value as Material); }}>{Object.entries(materials).map(([name, rate]) => <option key={name} value={name}>{name} · ${rate}/sq ft</option>)}</select></label>
            <label>Edge profile<select value={design.profile} onChange={e => change({ profile: e.target.value as Design['profile'] })}>{Object.entries(profiles).map(([name, rate]) => <option key={name} value={name}>{name} · {rate ? `$${rate}/lin ft` : 'included'}</option>)}</select></label>
            <label>Sink cutout<select value={design.sink} onChange={e => change({ sink: e.target.value as Design['sink'] })}>{Object.entries(sinks).map(([name, rate]) => <option key={name} value={name}>{name}{rate ? ` · $${rate}` : ''}</option>)}</select></label>
          </div>
          <div className="breakdown">
            <h2>Price breakdown</h2>
            {model && <dl>{lines.map(line => <div key={line.name}><dt>{line.name}<small>{line.calculation}</small></dt><dd>{money(line.amount)}</dd></div>)}</dl>}
            <p>Sample USD rates for material and fabrication. Installation, sink hardware and tax are separate.</p>
          </div>
        </aside>
      </fieldset>
    </>
  );
}