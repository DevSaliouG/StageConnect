import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { jobsAPI } from '../../services/api';
import { Job } from '../../types';
import JobList from '../../components/jobs/JobList';
import JobFilters from '../../components/jobs/JobFilters';

const defaultFilters = { search: '', type_offre: '', domaine: '', localisation: '' };

const JobsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    ...defaultFilters,
    search: searchParams.get('search') || '',
  });

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (filters.search) params.search = filters.search;
    if (filters.type_offre) params.type_offre = filters.type_offre;
    if (filters.domaine) params.domaine = filters.domaine;
    if (filters.localisation) params.localisation = filters.localisation;

    jobsAPI.getAll(params)
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data.results || [];
        setJobs(data);
      })
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Offres disponibles</h1>
        <p className="text-gray-500 mt-1">
          {loading ? 'Chargement...' : `${jobs.length} offre${jobs.length !== 1 ? 's' : ''} trouvée${jobs.length !== 1 ? 's' : ''}`}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-72 flex-shrink-0">
          <JobFilters
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(defaultFilters)}
          />
        </div>
        <div className="flex-1">
          <JobList jobs={jobs} loading={loading} />
        </div>
      </div>
    </div>
  );
};

export default JobsPage;
