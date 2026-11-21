import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { applicationsAPI } from '../../services/api';
import { Application } from '../../types';
import Card from '../../components/common/Card';
import Badge, { statusBadgeVariant, statusLabel, typeLabel, typeBadgeVariant } from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CandidatApplications: React.FC = () => {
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

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Mes candidatures</h1>
        <p className="text-gray-500 mt-1">{applications.length} candidature{applications.length !== 1 ? 's' : ''}</p>
      </div>

      {applications.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">Aucune candidature</h3>
          <p className="text-gray-500 mb-4">Commencez par parcourir les offres disponibles</p>
          <button
            onClick={() => navigate('/offres')}
            className="text-primary-600 font-medium hover:text-primary-700"
          >
            Voir les offres
          </button>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Offre</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Entreprise</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {applications.map((app) => (
                  <tr
                    key={app.id}
                    onClick={() => navigate(`/candidat/candidatures/${app.id}`)}
                    className="hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{app.job?.titre}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">{app.job?.company?.nom}</td>
                    <td className="px-5 py-4">
                      {app.job?.type_offre && (
                        <Badge variant={typeBadgeVariant(app.job.type_offre)}>
                          {typeLabel(app.job.type_offre)}
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">
                      {new Date(app.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={statusBadgeVariant(app.status)}>{statusLabel(app.status)}</Badge>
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

export default CandidatApplications;
