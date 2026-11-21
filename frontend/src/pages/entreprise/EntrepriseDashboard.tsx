import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, FileText, Users, ArrowRight, PlusCircle } from 'lucide-react';
import { jobsAPI, applicationsAPI } from '../../services/api';
import { Job, Application } from '../../types';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/common/Card';
import Badge, { statusBadgeVariant, statusLabel } from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';

const EntrepriseDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      jobsAPI.getCompanyJobs().then((r) => {
        const d = Array.isArray(r.data) ? r.data : r.data.results || [];
        setJobs(d);
      }),
      applicationsAPI.getReceived().then((r) => {
        const d = Array.isArray(r.data) ? r.data : r.data.results || [];
        setApplications(d);
      }),
    ]).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-500 mt-1">Bienvenue, {user?.first_name}</p>
        </div>
        <Button onClick={() => navigate('/entreprise/offres/nouvelle')} icon={<PlusCircle size={16} />}>
          Nouvelle offre
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
              <Briefcase size={20} className="text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{jobs.length}</p>
              <p className="text-sm text-gray-500">Offres publiées</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary-100 rounded-xl flex items-center justify-center">
              <FileText size={20} className="text-secondary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{applications.length}</p>
              <p className="text-sm text-gray-500">Candidatures reçues</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
              <Users size={20} className="text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {applications.filter((a) => a.status === 'en_attente').length}
              </p>
              <p className="text-sm text-gray-500">En attente de traitement</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Applications */}
      <Card className="mb-8">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Candidatures récentes</h2>
          <button onClick={() => navigate('/entreprise/candidatures')} className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
            Tout voir <ArrowRight size={14} />
          </button>
        </div>
        {applications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Aucune candidature reçue</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {applications.slice(0, 5).map((app) => (
              <div
                key={app.id}
                onClick={() => navigate(`/entreprise/candidatures/${app.id}`)}
                className="p-4 hover:bg-gray-50 cursor-pointer flex items-center justify-between"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900">
                    {app.candidat?.first_name} {app.candidat?.last_name}
                  </p>
                  <p className="text-sm text-gray-500">{app.job?.titre} — {new Date(app.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
                <Badge variant={statusBadgeVariant(app.status)}>{statusLabel(app.status)}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recent Jobs */}
      <Card>
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Mes offres</h2>
          <button onClick={() => navigate('/entreprise/offres')} className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
            Tout voir <ArrowRight size={14} />
          </button>
        </div>
        {jobs.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Aucune offre publiée</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {jobs.slice(0, 5).map((job) => (
              <div
                key={job.id}
                onClick={() => navigate(`/entreprise/offres/${job.id}/modifier`)}
                className="p-4 hover:bg-gray-50 cursor-pointer flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-gray-900">{job.titre}</p>
                  <p className="text-sm text-gray-500">{job.localisation} — {new Date(job.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
                <Badge variant={job.status === 'active' ? 'success' : 'gray'}>
                  {job.status === 'active' ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default EntrepriseDashboard;
