import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Plus, X } from 'lucide-react';
import { jobsAPI } from '../../services/api';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { TextArea, Select } from '../../components/common/Input';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const typeOptions = [
  { value: 'stage', label: 'Stage' },
  { value: 'emploi', label: 'Emploi' },
  { value: 'alternance', label: 'Alternance' },
];

const domaineOptions = [
  { value: 'developpement_web', label: 'Développement Web' },
  { value: 'developpement_mobile', label: 'Développement Mobile' },
  { value: 'data_science', label: 'Data Science' },
  { value: 'intelligence_artificielle', label: 'Intelligence Artificielle' },
  { value: 'cybersecurite', label: 'Cybersécurité' },
  { value: 'devops', label: 'DevOps' },
  { value: 'cloud', label: 'Cloud Computing' },
  { value: 'reseaux', label: 'Réseaux' },
  { value: 'design_ux', label: 'Design UX/UI' },
  { value: 'gestion_projet', label: 'Gestion de Projet' },
  { value: 'autre', label: 'Autre' },
];

const JobForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    titre: '', description: '', type_offre: 'stage', domaine: 'developpement_web',
    localisation: '', salaire_min: '', salaire_max: '', date_debut: '', duree: '',
    status: 'active',
  });
  const [competences, setCompetences] = useState<string[]>([]);
  const [newComp, setNewComp] = useState('');

  useEffect(() => {
    if (isEdit) {
      jobsAPI.getOne(id!)
        .then((res) => {
          const j = res.data;
          setForm({
            titre: j.titre || '', description: j.description || '',
            type_offre: j.type_offre || 'stage', domaine: j.domaine || 'developpement_web',
            localisation: j.localisation || '',
            salaire_min: j.salaire_min?.toString() || '',
            salaire_max: j.salaire_max?.toString() || '',
            date_debut: j.date_debut || '', duree: j.duree || '', status: j.status || 'active',
          });
          setCompetences(j.competences_requises || []);
        })
        .catch(() => toast.error('Offre introuvable'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const addCompetence = () => {
    if (newComp.trim() && !competences.includes(newComp.trim())) {
      setCompetences([...competences, newComp.trim()]);
      setNewComp('');
    }
  };

  const handleSave = async () => {
    if (!form.titre || !form.description) {
      toast.error('Le titre et la description sont obligatoires');
      return;
    }
    setSaving(true);
    try {
      const data: Record<string, any> = {
        ...form,
        competences_requises: competences,
        salaire_min: form.salaire_min ? parseInt(form.salaire_min) : null,
        salaire_max: form.salaire_max ? parseInt(form.salaire_max) : null,
        date_debut: form.date_debut || null,
      };
      if (isEdit) {
        await jobsAPI.update(id!, data);
        toast.success('Offre mise à jour !');
      } else {
        await jobsAPI.create(data);
        toast.success('Offre publiée !');
      }
      navigate('/entreprise/offres');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate('/entreprise/offres')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={16} /> Retour aux offres
      </button>

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? 'Modifier l\'offre' : 'Nouvelle offre'}
        </h1>
        <Button onClick={handleSave} loading={saving} icon={<Save size={16} />}>
          {isEdit ? 'Mettre à jour' : 'Publier'}
        </Button>
      </div>

      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Informations de l'offre</h2>
          <div className="space-y-4">
            <Input label="Titre du poste" value={form.titre} onChange={set('titre')} placeholder="Ex: Développeur Full Stack React/Django" required />
            <TextArea label="Description" value={form.description} onChange={set('description')} placeholder="Décrivez le poste, les missions, les responsabilités..." rows={6} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select label="Type d'offre" value={form.type_offre} onChange={set('type_offre')} options={typeOptions} />
              <Select label="Domaine" value={form.domaine} onChange={set('domaine')} options={domaineOptions} />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Détails pratiques</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Localisation" value={form.localisation} onChange={set('localisation')} placeholder="Paris, Lyon, Remote..." />
            <Input label="Durée" value={form.duree} onChange={set('duree')} placeholder="6 mois, CDI, 1 an..." />
            <Input label="Date de début" type="date" value={form.date_debut} onChange={set('date_debut')} />
            <div /> {/* spacer */}
            <Input label="Salaire minimum (€)" type="number" value={form.salaire_min} onChange={set('salaire_min')} placeholder="30000" />
            <Input label="Salaire maximum (€)" type="number" value={form.salaire_max} onChange={set('salaire_max')} placeholder="45000" />
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Compétences requises</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {competences.map((comp) => (
              <span key={comp} className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-50 text-primary-700 text-sm rounded-lg">
                {comp}
                <button onClick={() => setCompetences(competences.filter((c) => c !== comp))} className="hover:text-primary-900">
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Ajouter une compétence..."
              value={newComp}
              onChange={(e) => setNewComp(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCompetence())}
            />
            <Button variant="outline" onClick={addCompetence} icon={<Plus size={16} />}>
              Ajouter
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default JobForm;
