import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router-dom';
import { JobPage } from './pages/JobPage';
import { JobsPage } from './pages/JobsPage';
import { NewJobPage } from './pages/NewJobPage';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={new QueryClient()}>
      <BrowserRouter>
        <header className="app-header">
          <div className="header-inner">
            <Link to="/" className="app-title"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 7h18v6H13v12H7z" /></svg>Counter Quote</Link>
            <nav aria-label="Main navigation"><NavLink to="/jobs" end>Saved jobs</NavLink><Link to="/jobs/new" className="button secondary">New quote</Link></nav>
          </div>
        </header>
        <main className="page">
          <Routes>
            <Route path="/" element={<NewJobPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/new" element={<NewJobPage />} />
            <Route path="/jobs/:id" element={<JobPage />} />
          </Routes>
        </main>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);