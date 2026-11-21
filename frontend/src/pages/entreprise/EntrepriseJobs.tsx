import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Edit, Trash2, Briefcase } from 'lucide-react';
import { jobsAPI } from '../../services/api';
import { Job } from '../../types';
import Card from '../../components/common/Card';
import Badge, { typeLabel, typeBadgeVariant } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const EntrepriseJobs: React.FC = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = () => {
    jobsAPI.getCompanyJobs()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data.results || [];
        setJobs(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Supprimer cette offre ?')) return;
    try {
      await jobsAPI.delete(id);
      toast.success('Offre supprimée');
      fetchJobs();
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes offres</h1>
          <p className="text-gray-500 mt-1">{jobs.length} offre{jobs.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => navigate('/entreprise/offres/nouvelle')} icon={<PlusCircle size={16} />}>
          Nouvelle offre
        </Button>
      </div>

      {jobs.length === 0 ? (
        <Card className="p-12 text-center">
          <Briefcase size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">Aucune offre publiée</h3>
          <p className="text-gray-500 mb-4">Publiez votre première offre pour recevoir des candidatures</p>
          <Button onClick={() => navigate('/entreprise/offres/nouvelle')} icon={<PlusCircle size={16} />}>
            Publier une offre
          </Button>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Titre</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Localisation</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Statut</th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-900">{job.titre}</td>
                    <td className="px-5 py-4">
                      <Badge variant={typeBadgeVariant(job.type_offre)}>{typeLabel(job.type_offre)}</Badge>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">{job.localisation || '—'}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{new Date(job.created_at).toLocaleDateString('fr-FR')}</td>
                    <td className="px-5 py-4">
                      <Badge variant={job.status === 'active' ? 'success' : 'gray'}>
                        {job.status === 'active' ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => navigate(`/entreprise/offres/${job.id}/modifier`)}
                          className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary-600"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={(e) => handleDelete(job.id, e)}
                          className="p-1.5 rounded hover:bg-red-50 text-gray-500 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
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

export default EntrepriseJobs;
