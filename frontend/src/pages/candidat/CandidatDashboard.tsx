import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, CheckCircle, XCircle, Briefcase, ArrowRight } from 'lucide-react';
import { applicationsAPI } from '../../services/api';
import { Application } from '../../types';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/common/Card';
import Badge, { statusBadgeVariant, statusLabel } from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CandidatDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationsAPI.getMine()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data.results || [];
        setApplications(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: applications.length,
    en_attente: applications.filter((a) => a.status === 'en_attente').length,
    accepte: applications.filter((a) => a.status === 'accepte').length,
    refuse: applications.filter((a) => a.status === 'refuse').length,
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Bonjour, {user?.first_name} !
        </h1>
        <p className="text-gray-500 mt-1">Voici un aperçu de vos candidatures</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
              <FileText size={20} className="text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Candidatures</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
              <Clock size={20} className="text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.en_attente}</p>
              <p className="text-sm text-gray-500">En attente</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle size={20} className="text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.accepte}</p>
              <p className="text-sm text-gray-500">Acceptées</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <XCircle size={20} className="text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.refuse}</p>
              <p className="text-sm text-gray-500">Refusées</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Applications */}
      <Card className="mb-8">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Candidatures récentes</h2>
          <button
            onClick={() => navigate('/candidat/candidatures')}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            Tout voir <ArrowRight size={14} />
          </button>
        </div>
        {applications.length === 0 ? (
          <div className="p-8 text-center">
            <Briefcase size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 mb-3">Vous n'avez pas encore postulé</p>
            <button
              onClick={() => navigate('/offres')}
              className="text-primary-600 font-medium text-sm hover:text-primary-700"
            >
              Parcourir les offres
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {applications.slice(0, 5).map((app) => (
              <div
                key={app.id}
                onClick={() => navigate(`/candidat/candidatures/${app.id}`)}
                className="p-4 hover:bg-gray-50 cursor-pointer flex items-center justify-between"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900 truncate">{app.job?.titre}</p>
                  <p className="text-sm text-gray-500">{app.job?.company?.nom} — {new Date(app.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
                <Badge variant={statusBadgeVariant(app.status)}>{statusLabel(app.status)}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card hover onClick={() => navigate('/offres')} className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
              <Briefcase size={20} className="text-primary-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Parcourir les offres</p>
              <p className="text-sm text-gray-500">Trouvez votre prochaine opportunité</p>
            </div>
          </div>
        </Card>
        <Card hover onClick={() => navigate('/candidat/profil')} className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary-100 rounded-xl flex items-center justify-center">
              <FileText size={20} className="text-secondary-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Compléter mon profil</p>
              <p className="text-sm text-gray-500">Ajoutez vos compétences et votre CV</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CandidatDashboard;
