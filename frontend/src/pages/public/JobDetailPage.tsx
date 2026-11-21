import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Clock, Calendar, Building2, DollarSign, ArrowLeft, Send } from 'lucide-react';
import { jobsAPI, applicationsAPI } from '../../services/api';
import { Job } from '../../types';
import { useAuth } from '../../context/AuthContext';
import Badge, { typeLabel, typeBadgeVariant } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { TextArea } from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const JobDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isCandidat, isAuthenticated } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApply, setShowApply] = useState(false);
  const [motivation, setMotivation] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!id) return;
    jobsAPI.getOne(id)
      .then((res) => setJob(res.data))
      .catch(() => toast.error('Offre introuvable'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    if (!id) return;
    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('job', id);
      formData.append('lettre_motivation', motivation);
      if (cvFile) formData.append('cv', cvFile);
      await applicationsAPI.create(formData);
      toast.success('Candidature envoyée !');
      setShowApply(false);
      setMotivation('');
      setCvFile(null);
    } catch (err: any) {
      const msg = err.response?.data?.detail || err.response?.data?.error || 'Erreur lors de l\'envoi';
      toast.error(msg);
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!job) return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <p className="text-gray-500">Offre introuvable.</p>
      <Button variant="outline" onClick={() => navigate('/offres')} className="mt-4">Retour aux offres</Button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={16} /> Retour
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Badge variant={typeBadgeVariant(job.type_offre)}>{typeLabel(job.type_offre)}</Badge>
                {job.domaine && <Badge variant="gray">{job.domaine.replace(/_/g, ' ')}</Badge>}
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{job.titre}</h1>
              <div className="flex items-center gap-2 mt-2 text-gray-500">
                <Building2 size={16} />
                <span className="font-medium">{job.company?.nom}</span>
              </div>
            </div>
            {isCandidat && (
              <Button onClick={() => setShowApply(true)} icon={<Send size={16} />} size="lg">
                Postuler
              </Button>
            )}
            {!isAuthenticated && (
              <Button onClick={() => navigate('/connexion')} variant="outline" size="lg">
                Connectez-vous pour postuler
              </Button>
            )}
          </div>

          <div className="flex flex-wrap gap-4 mb-8 text-sm text-gray-600">
            {job.localisation && (
              <div className="flex items-center gap-1.5">
                <MapPin size={16} className="text-gray-400" />
                {job.localisation}
              </div>
            )}
            {job.duree && (
              <div className="flex items-center gap-1.5">
                <Clock size={16} className="text-gray-400" />
                {job.duree}
              </div>
            )}
            {job.date_debut && (
              <div className="flex items-center gap-1.5">
                <Calendar size={16} className="text-gray-400" />
                Début: {new Date(job.date_debut).toLocaleDateString('fr-FR')}
              </div>
            )}
            {(job.salaire_min || job.salaire_max) && (
              <div className="flex items-center gap-1.5">
                <DollarSign size={16} className="text-gray-400" />
                {job.salaire_min && job.salaire_max
                  ? `${job.salaire_min}€ - ${job.salaire_max}€`
                  : job.salaire_min ? `À partir de ${job.salaire_min}€` : `Jusqu'à ${job.salaire_max}€`
                }
              </div>
            )}
          </div>

          <div className="prose prose-sm max-w-none mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Description du poste</h3>
            <div className="text-gray-600 whitespace-pre-line">{job.description}</div>
          </div>

          {job.competences_requises?.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Compétences requises</h3>
              <div className="flex flex-wrap gap-2">
                {job.competences_requises.map((comp, i) => (
                  <span key={i} className="px-3 py-1.5 bg-primary-50 text-primary-700 text-sm rounded-lg font-medium">
                    {comp}
                  </span>
                ))}
              </div>
            </div>
          )}

          {job.company && (
            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">À propos de l'entreprise</h3>
              <div className="bg-gray-50 rounded-xl p-5">
                <p className="font-medium text-gray-900 mb-1">{job.company.nom}</p>
                {job.company.secteur && <p className="text-sm text-gray-500 mb-2">Secteur: {job.company.secteur}</p>}
                {job.company.description && <p className="text-sm text-gray-600">{job.company.description}</p>}
                {job.company.ville && (
                  <div className="flex items-center gap-1 mt-2 text-sm text-gray-500">
                    <MapPin size={14} /> {job.company.ville}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={showApply} onClose={() => setShowApply(false)} title="Postuler à cette offre" size="lg">
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="font-medium text-gray-900">{job.titre}</p>
            <p className="text-sm text-gray-500">{job.company?.nom}</p>
          </div>

          <TextArea
            label="Lettre de motivation"
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            placeholder="Expliquez pourquoi vous êtes intéressé par cette offre..."
            rows={6}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CV (PDF)</label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setCvFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShowApply(false)}>Annuler</Button>
            <Button onClick={handleApply} loading={applying} icon={<Send size={16} />}>
              Envoyer ma candidature
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default JobDetailPage;
