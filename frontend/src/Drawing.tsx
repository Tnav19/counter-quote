import { cornerRadius, geometry, measure, toward, type Design, type Point } from './quote';

export type DrawingMode = 'edges' | 'corners';

interface Props {
  design: Design;
  model: ReturnType<typeof geometry>;
  mode: DrawingMode;
  onToggle: (index: number) => void;
}

export function Drawing({ design, model, mode, onToggle }: Props) {
  const { width, height, depth, shape, sink } = design;
  const scale = Math.min(490 / width, 288 / height);
  const x = (640 - width * scale) / 2;
  const y = (392 - height * scale) / 2 + 14;
  const screen = ([px, py]: Point): Point => [x + px * scale, y + py * scale];
  const { edges, corners, rounded } = model;
  const trim = (index: number) => rounded.some(c => c.index === index) ? cornerRadius : 0;
  const paths = edges.map(({ start, end, index }) => {
    const next = (index + 1) % edges.length;
    const nextEnd = edges[next].end;
    const a = screen(toward(start, end, trim(index)));
    const b = screen(toward(end, start, trim(next)));
    const c = screen(toward(end, nextEnd, trim(next)));
    const r = trim(next) * scale;
    return { a, b, arc: r ? ` A ${r} ${r} 0 0 1 ${c.join(' ')}` : '' };
  });
  const polygon = paths.map(({ a, b, arc }, i) => `${i === 0 ? 'M ' + a.join(' ') : ''} L ${b.join(' ')}${arc}`).join('') + ' Z';
  const right = x + width * scale;
  const bottom = y + height * scale;
  const sinkWidth = Math.min(30, width * 0.48) * scale;
  const sinkHeight = Math.min(18, (shape === 'rectangle' ? height : depth) * 0.64) * scale;
  const sinkX = x + width * scale * (shape === 'l' ? 0.66 : 0.5);
  const sinkY = y + (shape === 'rectangle' ? height : depth) * scale / 2;
  const dimY = y - 25;
  const dimX = x - 25;

  return (
    <svg className="blueprint" viewBox="0 0 640 392" role="img" aria-label={`${width} by ${height} inch ${shape === 'rectangle' ? 'rectangle' : shape.toUpperCase() + '-shape'} countertop plan`}>
      <defs>
        <pattern id="small-grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M 16 0 H 0 V 16" fill="none" stroke="#253b44" strokeWidth="1" /></pattern>
        <pattern id="plan-grid" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="url(#small-grid)" /><path d="M 80 0 H 0 V 80" fill="none" stroke="#314952" strokeWidth="1" /></pattern>
        <pattern id="stone-hatch" width="9" height="9" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#29464a" /><path d="M 0 0 V 9" stroke="#34565a" strokeWidth="2" /></pattern>
      </defs>
      <rect width="640" height="392" fill="url(#plan-grid)" />
      <g className="dimensions">
        <path d={`M ${x} ${y-6} V ${dimY-6} M ${right} ${y-6} V ${dimY-6} M ${x} ${dimY} H ${right} M ${x-6} ${y} H ${dimX-6} M ${x-6} ${bottom} H ${dimX-6} M ${dimX} ${y} V ${bottom}`} />
        <text x={(x + right) / 2} y={dimY - 8}>{measure(width)}″</text>
        <text transform={`translate(${dimX-9} ${(y+bottom)/2}) rotate(-90)`}>{measure(height)}″</text>
      </g>
      <path d={polygon} fill="url(#stone-hatch)" stroke="#95aaa9" strokeWidth="2" />
      {sink !== 'None' && <g pointerEvents="none">
        <rect x={sinkX - sinkWidth/2} y={sinkY - sinkHeight/2} width={sinkWidth} height={sinkHeight} rx="5" fill="#162b33" stroke="#a9c8c7" strokeDasharray={sink === 'Undermount' ? '4 3' : undefined} />
        <rect x={sinkX - sinkWidth*0.39} y={sinkY - sinkHeight*0.36} width={sinkWidth*0.78} height={sinkHeight*0.72} rx="4" fill="none" stroke="#648389" />
        <circle cx={sinkX} cy={sinkY} r={Math.min(4, sinkHeight * .17)} fill="none" stroke="#a9c8c7" />
      </g>}
      {edges.map(({ start, end, length, index }) => {
        const { a, b } = paths[index];
        const active = design.finished.includes(index);
        const [mx, my] = screen([(start[0] + end[0]) / 2, (start[1] + end[1]) / 2]);
        const lx = mx + (end[1] - start[1]) / length * 15;
        const ly = my - (end[0] - start[0]) / length * 15;
        return <g key={index} className={mode === 'edges' ? 'plan-target' : undefined} onClick={mode === 'edges' ? () => onToggle(index) : undefined} aria-hidden="true">
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={active ? '#8ce2bf' : '#95aaa9'} strokeWidth={active ? 3 : 2} />
          {mode === 'edges' && <>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="transparent" strokeWidth="24" />
            <circle className="plan-mark" cx={lx} cy={ly} r="9" fill={active ? '#8ce2bf' : '#b8c8cc'} />
            <text className="plan-id" x={lx} y={ly + 0.5}>{index + 1}</text>
          </>}
        </g>;
      })}
      {mode === 'corners' && corners.filter(c => c.outside).map(({ point, index }) => {
        const [cx, cy] = screen(point);
        return <g key={index} className="plan-target" onClick={() => onToggle(index)} aria-hidden="true">
          <circle className="plan-mark" cx={cx} cy={cy} r="12" fill={trim(index) ? '#8ce2bf' : '#b8c8cc'} />
          <text className="plan-id" x={cx} y={cy + 0.5}>{index + 1}</text>
        </g>;
      })}
    </svg>
  );
}