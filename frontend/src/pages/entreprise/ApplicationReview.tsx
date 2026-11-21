import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Mail, Phone, MapPin, Calendar, ExternalLink } from 'lucide-react';
import { applicationsAPI } from '../../services/api';
import { Application } from '../../types';
import Card from '../../components/common/Card';
import Badge, { statusBadgeVariant, statusLabel } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { TextArea, Select } from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const statusOptions = [
  { value: 'en_attente', label: 'En attente' },
  { value: 'en_cours', label: "En cours d'examen" },
  { value: 'preselectionne', label: 'Présélectionné' },
  { value: 'accepte', label: 'Accepté' },
  { value: 'refuse', label: 'Refusé' },
];

const ApplicationReview: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    applicationsAPI.getReceivedOne(id)
      .then((res) => {
        setApp(res.data);
        setNewStatus(res.data.status);
        setNotes(res.data.notes_entreprise || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!id || !app) return;
    setSaving(true);
    try {
      await applicationsAPI.updateStatus(id, newStatus, notes);
      setApp({ ...app, status: newStatus as Application['status'], notes_entreprise: notes });
      toast.success('Statut mis à jour !');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadCV = async () => {
    if (!id) return;
    try {
      const res = await applicationsAPI.downloadCV(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `cv_${app?.candidat?.last_name || 'candidat'}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('CV non disponible');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!app) return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <p className="text-gray-500">Candidature introuvable.</p>
      <Button variant="outline" onClick={() => navigate('/entreprise/candidatures')} className="mt-4">Retour</Button>
    </div>
  );

  const c = app.candidat;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate('/entreprise/candidatures')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={16} /> Retour aux candidatures
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Candidate Profile */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6">
            <div className="text-center mb-4">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-bold text-primary-700">
                  {c?.first_name?.[0]}{c?.last_name?.[0]}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-gray-900">{c?.first_name} {c?.last_name}</h2>
              {c?.titre && <p className="text-sm text-gray-500">{c.titre}</p>}
            </div>

            <div className="space-y-3 text-sm">
              {c?.email && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail size={14} className="text-gray-400" /> {c.email}
                </div>
              )}
              {c?.telephone && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone size={14} className="text-gray-400" /> {c.telephone}
                </div>
              )}
              {c?.adresse && (
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin size={14} className="text-gray-400" /> {c.adresse}
                </div>
              )}
            </div>

            {c?.bio && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">{c.bio}</p>
              </div>
            )}

            {c?.competences && c.competences.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Compétences</h3>
                <div className="flex flex-wrap gap-1.5">
                  {c.competences.map((comp, i) => (
                    <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md">{comp}</span>
                  ))}
                </div>
              </div>
            )}

            {(c?.linkedin || c?.github) && (
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                {c?.linkedin && (
                  <a href={c.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700">
                    <ExternalLink size={14} /> LinkedIn
                  </a>
                )}
                {c?.github && (
                  <a href={c.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700">
                    <ExternalLink size={14} /> GitHub
                  </a>
                )}
              </div>
            )}

            {app.cv && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <Button variant="outline" size="sm" onClick={handleDownloadCV} icon={<Download size={14} />} className="w-full">
                  Télécharger le CV
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Application details & status */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Candidature pour: {app.job?.titre}</h2>
              <Badge variant={statusBadgeVariant(app.status)}>{statusLabel(app.status)}</Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
              <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(app.created_at).toLocaleDateString('fr-FR')}</span>
            </div>
            {app.lettre_motivation && (
              <div>
                <h3 className="font-medium text-gray-700 mb-2">Lettre de motivation</h3>
                <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600 whitespace-pre-line">
                  {app.lettre_motivation}
                </div>
              </div>
            )}
          </Card>

          {/* Update Status */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Traitement de la candidature</h2>
            <div className="space-y-4">
              <Select
                label="Modifier le statut"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                options={statusOptions}
              />
              <TextArea
                label="Notes internes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes sur le candidat..."
                rows={3}
              />
              <Button onClick={handleUpdateStatus} loading={saving}>
                Enregistrer
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ApplicationReview;
