import React, { useState, useEffect } from 'react';
import { Save, Plus, X, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { TextArea } from '../../components/common/Input';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { Education, Experience } from '../../types';

const CandidatProfile: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', telephone: '', adresse: '',
    date_naissance: '', titre: '', bio: '', linkedin: '', github: '',
  });
  const [competences, setCompetences] = useState<string[]>([]);
  const [newComp, setNewComp] = useState('');
  const [formation, setFormation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [cvFile, setCvFile] = useState<File | null>(null);

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        date_naissance: user.date_naissance || '',
        titre: user.titre || '',
        bio: user.bio || '',
        linkedin: user.linkedin || '',
        github: user.github || '',
      });
      setCompetences(user.competences || []);
      setFormation(user.formation || []);
      setExperience(user.experience || []);
    }
  }, [user]);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const addCompetence = () => {
    if (newComp.trim() && !competences.includes(newComp.trim())) {
      setCompetences([...competences, newComp.trim()]);
      setNewComp('');
    }
  };

  const removeCompetence = (comp: string) => {
    setCompetences(competences.filter((c) => c !== comp));
  };

  const addFormation = () => {
    setFormation([...formation, { diplome: '', etablissement: '', annee: '' }]);
  };

  const updateFormation = (index: number, field: keyof Education, value: string) => {
    const updated = [...formation];
    updated[index] = { ...updated[index], [field]: value };
    setFormation(updated);
  };

  const removeFormation = (index: number) => {
    setFormation(formation.filter((_, i) => i !== index));
  };

  const addExperience = () => {
    setExperience([...experience, { poste: '', entreprise: '', duree: '', description: '' }]);
  };

  const updateExperience = (index: number, field: keyof Experience, value: string) => {
    const updated = [...experience];
    updated[index] = { ...updated[index], [field]: value };
    setExperience(updated);
  };

  const removeExperience = (index: number) => {
    setExperience(experience.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data: Record<string, any> = {
        ...form,
        competences,
        formation,
        experience,
      };

      if (cvFile) {
        const formData = new FormData();
        Object.entries(data).forEach(([key, val]) => {
          if (Array.isArray(val)) {
            formData.append(key, JSON.stringify(val));
          } else {
            formData.append(key, val as string);
          }
        });
        formData.append('cv', cvFile);
        await authAPI.updateProfileFormData(formData);
      } else {
        await authAPI.updateProfile(data);
      }
      await refreshProfile();
      toast.success('Profil mis à jour !');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mon profil</h1>
          <p className="text-gray-500 mt-1">Complétez votre profil pour maximiser vos chances</p>
        </div>
        <Button onClick={handleSave} loading={saving} icon={<Save size={16} />}>
          Enregistrer
        </Button>
      </div>

      <div className="space-y-6">
        {/* Personal Info */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Informations personnelles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Prénom" value={form.first_name} onChange={set('first_name')} />
            <Input label="Nom" value={form.last_name} onChange={set('last_name')} />
            <Input label="Email" type="email" value={form.email} onChange={set('email')} />
            <Input label="Téléphone" value={form.telephone} onChange={set('telephone')} />
            <Input label="Adresse" value={form.adresse} onChange={set('adresse')} />
            <Input label="Date de naissance" type="date" value={form.date_naissance} onChange={set('date_naissance')} />
          </div>
        </Card>

        {/* Professional Info */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Profil professionnel</h2>
          <div className="space-y-4">
            <Input label="Titre" value={form.titre} onChange={set('titre')} placeholder="Ex: Développeur Full Stack" />
            <TextArea label="Bio" value={form.bio} onChange={set('bio')} placeholder="Présentez-vous en quelques lignes..." />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="LinkedIn" value={form.linkedin} onChange={set('linkedin')} placeholder="https://linkedin.com/in/..." />
              <Input label="GitHub" value={form.github} onChange={set('github')} placeholder="https://github.com/..." />
            </div>
          </div>
        </Card>

        {/* Skills */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Compétences</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {competences.map((comp) => (
              <span key={comp} className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-50 text-primary-700 text-sm rounded-lg">
                {comp}
                <button onClick={() => removeCompetence(comp)} className="hover:text-primary-900">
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

        {/* Education */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Formation</h2>
            <Button variant="outline" size="sm" onClick={addFormation} icon={<Plus size={14} />}>
              Ajouter
            </Button>
          </div>
          {formation.length === 0 && (
            <p className="text-sm text-gray-400 py-4 text-center">Aucune formation ajoutée</p>
          )}
          <div className="space-y-4">
            {formation.map((f, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 relative">
                <button
                  onClick={() => removeFormation(i)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                >
                  <X size={16} />
                </button>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input placeholder="Diplôme" value={f.diplome} onChange={(e) => updateFormation(i, 'diplome', e.target.value)} />
                  <Input placeholder="Établissement" value={f.etablissement} onChange={(e) => updateFormation(i, 'etablissement', e.target.value)} />
                  <Input placeholder="Année" value={f.annee} onChange={(e) => updateFormation(i, 'annee', e.target.value)} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Experience */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Expérience</h2>
            <Button variant="outline" size="sm" onClick={addExperience} icon={<Plus size={14} />}>
              Ajouter
            </Button>
          </div>
          {experience.length === 0 && (
            <p className="text-sm text-gray-400 py-4 text-center">Aucune expérience ajoutée</p>
          )}
          <div className="space-y-4">
            {experience.map((exp, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 relative">
                <button
                  onClick={() => removeExperience(i)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                >
                  <X size={16} />
                </button>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                  <Input placeholder="Poste" value={exp.poste} onChange={(e) => updateExperience(i, 'poste', e.target.value)} />
                  <Input placeholder="Entreprise" value={exp.entreprise} onChange={(e) => updateExperience(i, 'entreprise', e.target.value)} />
                  <Input placeholder="Durée" value={exp.duree} onChange={(e) => updateExperience(i, 'duree', e.target.value)} />
                </div>
                <TextArea placeholder="Description" value={exp.description} onChange={(e) => updateExperience(i, 'description', e.target.value)} rows={2} />
              </div>
            ))}
          </div>
        </Card>

        {/* CV Upload */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">CV</h2>
          {user.cv && (
            <div className="mb-3 p-3 bg-green-50 rounded-lg text-sm text-green-700">
              Un CV est déjà téléchargé.
            </div>
          )}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-700 rounded-lg cursor-pointer hover:bg-primary-100 text-sm font-medium">
              <Upload size={16} />
              {cvFile ? cvFile.name : 'Choisir un fichier PDF'}
              <input type="file" accept=".pdf" className="hidden" onChange={(e) => setCvFile(e.target.files?.[0] || null)} />
            </label>
            {cvFile && (
              <button onClick={() => setCvFile(null)} className="text-gray-400 hover:text-red-500">
                <X size={16} />
              </button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CandidatProfile;
