import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, MapPin, Calendar, Clock } from 'lucide-react';
import { applicationsAPI } from '../../services/api';
import { Application } from '../../types';
import Card from '../../components/common/Card';
import Badge, { statusBadgeVariant, statusLabel, typeLabel, typeBadgeVariant } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const statusSteps = ['en_attente', 'en_cours', 'preselectionne', 'accepte'];

const ApplicationDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    applicationsAPI.getMyOne(id)
      .then((res) => setApp(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!app) return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <p className="text-gray-500">Candidature introuvable.</p>
      <Button variant="outline" onClick={() => navigate('/candidat/candidatures')} className="mt-4">Retour</Button>
    </div>
  );

  const currentStepIndex = app.status === 'refuse' ? -1 : statusSteps.indexOf(app.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate('/candidat/candidatures')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={16} /> Retour aux candidatures
      </button>

      {/* Status timeline */}
      <Card className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Statut de la candidature</h2>
          <Badge variant={statusBadgeVariant(app.status)}>{statusLabel(app.status)}</Badge>
        </div>

        {app.status !== 'refuse' ? (
          <div className="flex items-center justify-between">
            {statusSteps.map((step, i) => (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    i <= currentStepIndex
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {i + 1}
                  </div>
                  <span className="text-xs text-gray-500 mt-1 text-center">{statusLabel(step)}</span>
                </div>
                {i < statusSteps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 ${i < currentStepIndex ? 'bg-primary-600' : 'bg-gray-200'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="bg-red-50 rounded-lg p-4 text-center">
            <p className="text-red-700 font-medium">Cette candidature a été refusée</p>
          </div>
        )}
      </Card>

      {/* Job Info */}
      {app.job && (
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Détails de l'offre</h2>
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{app.job.titre}</h3>
              <div className="flex items-center gap-2 mt-1 text-gray-500">
                <Building2 size={16} />
                <span>{app.job.company?.nom}</span>
              </div>
            </div>
            <Badge variant={typeBadgeVariant(app.job.type_offre)}>{typeLabel(app.job.type_offre)}</Badge>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            {app.job.localisation && (
              <span className="flex items-center gap-1"><MapPin size={14} /> {app.job.localisation}</span>
            )}
            {app.job.duree && (
              <span className="flex items-center gap-1"><Clock size={14} /> {app.job.duree}</span>
            )}
          </div>
        </Card>
      )}

      {/* Motivation letter */}
      {app.lettre_motivation && (
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Lettre de motivation</h2>
          <p className="text-gray-600 whitespace-pre-line">{app.lettre_motivation}</p>
        </Card>
      )}

      {/* Dates */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Informations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Calendar size={16} className="text-gray-400" />
            Postulé le: {new Date(app.created_at).toLocaleDateString('fr-FR')}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Calendar size={16} className="text-gray-400" />
            Dernière mise à jour: {new Date(app.updated_at).toLocaleDateString('fr-FR')}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ApplicationDetail;
