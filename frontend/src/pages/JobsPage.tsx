import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getJobs } from '../api';
import { layouts, readDesign } from '../quote';

export function JobsPage() {
  const { data: jobs, error } = useQuery({ queryKey: ['jobs'], queryFn: getJobs });
  return <>
    <div className="page-head"><div><h1>Saved jobs</h1><p>Open a job to review its drawing or update its estimate.</p></div></div>
    {error ? <p className="error banner" role="alert">{error.message}</p> : !jobs ? <p>Loading jobs…</p> : !jobs.length ? <p>Save a quote to start your job list.</p> :
      <section className="panel jobs-list" aria-label="Saved jobs">
        {jobs.map(job => <Link className="job-row" key={job.id} to={`/jobs/${job.id}`}>
          <div><strong>{job.customerName}</strong><span>Job {job.id} · {job.designJson ? layouts[readDesign(job.designJson).shape].label : 'Layout pending'}</span></div><span>{job.material}</span>
        </Link>)}
      </section>}
  </>;
}