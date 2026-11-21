import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { companiesAPI } from '../../services/api';
import { Company } from '../../types';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { TextArea, Select } from '../../components/common/Input';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const secteurOptions = [
  { value: '', label: 'Sélectionner un secteur' },
  { value: 'technologie', label: 'Technologie' },
  { value: 'finance', label: 'Finance' },
  { value: 'sante', label: 'Santé' },
  { value: 'education', label: 'Éducation' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'industrie', label: 'Industrie' },
  { value: 'commerce', label: 'Commerce' },
  { value: 'telecom', label: 'Télécommunications' },
  { value: 'autre', label: 'Autre' },
];

const tailleOptions = [
  { value: '', label: 'Sélectionner la taille' },
  { value: '1-10', label: '1-10 employés' },
  { value: '11-50', label: '11-50 employés' },
  { value: '51-200', label: '51-200 employés' },
  { value: '201-500', label: '201-500 employés' },
  { value: '500+', label: 'Plus de 500 employés' },
];

const EntrepriseProfile: React.FC = () => {
  const [, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    nom: '', description: '', secteur: '', site_web: '',
    adresse: '', ville: '', taille: '',
  });

  useEffect(() => {
    companiesAPI.getProfile()
      .then((res) => {
        setCompany(res.data);
        setForm({
          nom: res.data.nom || '',
          description: res.data.description || '',
          secteur: res.data.secteur || '',
          site_web: res.data.site_web || '',
          adresse: res.data.adresse || '',
          ville: res.data.ville || '',
          taille: res.data.taille || '',
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSave = async () => {
    setSaving(true);
    try {
      await companiesAPI.updateProfile(form);
      toast.success('Profil entreprise mis à jour !');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profil entreprise</h1>
          <p className="text-gray-500 mt-1">Gérez les informations de votre entreprise</p>
        </div>
        <Button onClick={handleSave} loading={saving} icon={<Save size={16} />}>
          Enregistrer
        </Button>
      </div>

      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Informations générales</h2>
          <div className="space-y-4">
            <Input label="Nom de l'entreprise" value={form.nom} onChange={set('nom')} />
            <TextArea label="Description" value={form.description} onChange={set('description')} placeholder="Décrivez votre entreprise..." rows={4} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select label="Secteur d'activité" value={form.secteur} onChange={set('secteur')} options={secteurOptions} />
              <Select label="Taille de l'entreprise" value={form.taille} onChange={set('taille')} options={tailleOptions} />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Coordonnées</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Site web" value={form.site_web} onChange={set('site_web')} placeholder="https://..." />
            <Input label="Ville" value={form.ville} onChange={set('ville')} />
            <Input label="Adresse" value={form.adresse} onChange={set('adresse')} className="sm:col-span-2" />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default EntrepriseProfile;
