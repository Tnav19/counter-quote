import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { getJob } from '../api';
import { Studio } from '../Studio';

export function JobPage() {
  const id = Number(useParams().id);
  const { data: job, error } = useQuery({ queryKey: ['jobs', id], queryFn: () => getJob(id), retry: false });
  if (error) return <p className="error banner" role="alert">{error.message}</p>;
  if (!job) return <p>Loading quote…</p>;
  return <Studio key={job.id} job={job} />;
}