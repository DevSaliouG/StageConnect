import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Building2, Briefcase, FileText, TrendingUp } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { Stats } from '../../types';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats()
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const s = stats || {
    total_users: 0, total_candidats: 0, total_entreprises: 0,
    total_jobs: 0, jobs_stage: 0, jobs_emploi: 0,
    total_applications: 0, applications_by_status: {},
  };

  const statusColors: Record<string, string> = {
    en_attente: 'bg-yellow-500',
    en_cours: 'bg-blue-500',
    preselectionne: 'bg-purple-500',
    accepte: 'bg-green-500',
    refuse: 'bg-red-500',
  };

  const statusLabels: Record<string, string> = {
    en_attente: 'En attente',
    en_cours: "En cours d'examen",
    preselectionne: 'Présélectionné',
    accepte: 'Accepté',
    refuse: 'Refusé',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord administrateur</h1>
        <p className="text-gray-500 mt-1">Vue d'ensemble de la plateforme</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card hover onClick={() => navigate('/admin/utilisateurs')} className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
              <Users size={24} className="text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.total_users}</p>
              <p className="text-sm text-gray-500">Utilisateurs</p>
            </div>
          </div>
        </Card>
        <Card hover onClick={() => navigate('/admin/entreprises')} className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
              <Building2 size={24} className="text-secondary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.total_entreprises}</p>
              <p className="text-sm text-gray-500">Entreprises</p>
            </div>
          </div>
        </Card>
        <Card hover onClick={() => navigate('/admin/offres')} className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <Briefcase size={24} className="text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.total_jobs}</p>
              <p className="text-sm text-gray-500">Offres</p>
            </div>
          </div>
        </Card>
        <Card hover onClick={() => navigate('/admin/candidatures')} className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <FileText size={24} className="text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.total_applications}</p>
              <p className="text-sm text-gray-500">Candidatures</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Jobs by Type */}
        <Card className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-gray-400" />
            Offres par type
          </h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Stages</span>
                <span className="font-medium text-gray-900">{s.jobs_stage}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className="bg-blue-500 h-3 rounded-full transition-all"
                  style={{ width: `${s.total_jobs ? (s.jobs_stage / s.total_jobs) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Emplois</span>
                <span className="font-medium text-gray-900">{s.jobs_emploi}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full transition-all"
                  style={{ width: `${s.total_jobs ? (s.jobs_emploi / s.total_jobs) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Alternances</span>
                <span className="font-medium text-gray-900">{s.total_jobs - s.jobs_stage - s.jobs_emploi}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className="bg-purple-500 h-3 rounded-full transition-all"
                  style={{ width: `${s.total_jobs ? ((s.total_jobs - s.jobs_stage - s.jobs_emploi) / s.total_jobs) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Applications by Status */}
        <Card className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-gray-400" />
            Candidatures par statut
          </h2>
          <div className="space-y-3">
            {Object.entries(s.applications_by_status || {}).map(([status, count]) => (
              <div key={status}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{statusLabels[status] || status}</span>
                  <span className="font-medium text-gray-900">{count as number}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className={`${statusColors[status] || 'bg-gray-400'} h-3 rounded-full transition-all`}
                    style={{ width: `${s.total_applications ? ((count as number) / s.total_applications) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
            {Object.keys(s.applications_by_status || {}).length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Aucune donnée disponible</p>
            )}
          </div>
        </Card>

        {/* User Distribution */}
        <Card className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Répartition des utilisateurs</h2>
          <div className="flex items-center gap-8">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary-600">{s.total_candidats}</p>
              <p className="text-sm text-gray-500">Candidats</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-secondary-600">{s.total_entreprises}</p>
              <p className="text-sm text-gray-500">Entreprises</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-600">{s.total_users - s.total_candidats - s.total_entreprises}</p>
              <p className="text-sm text-gray-500">Admins</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
