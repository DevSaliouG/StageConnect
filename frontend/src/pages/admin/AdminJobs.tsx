import React, { useEffect, useState } from 'react';
import { Briefcase } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { Job } from '../../types';
import Card from '../../components/common/Card';
import Badge, { typeLabel, typeBadgeVariant } from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminJobs: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getJobs()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data.results || [];
        setJobs(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Toutes les offres</h1>
        <p className="text-gray-500 mt-1">{jobs.length} offre{jobs.length !== 1 ? 's' : ''}</p>
      </div>

      {jobs.length === 0 ? (
        <Card className="p-12 text-center">
          <Briefcase size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucune offre publiée</p>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Titre</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Entreprise</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Domaine</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Localisation</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-900">{job.titre}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{job.company?.nom || '—'}</td>
                    <td className="px-5 py-4">
                      <Badge variant={typeBadgeVariant(job.type_offre)}>{typeLabel(job.type_offre)}</Badge>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">{job.domaine?.replace(/_/g, ' ') || '—'}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{job.localisation || '—'}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{new Date(job.created_at).toLocaleDateString('fr-FR')}</td>
                    <td className="px-5 py-4">
                      <Badge variant={job.status === 'active' ? 'success' : 'gray'}>
                        {job.status === 'active' ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default AdminJobs;
