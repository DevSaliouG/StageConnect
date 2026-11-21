import React from 'react';
import { Search, X } from 'lucide-react';

interface Filters {
  search: string;
  type_offre: string;
  domaine: string;
  localisation: string;
}

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onReset: () => void;
}

const typeOptions = [
  { value: '', label: 'Tous les types' },
  { value: 'stage', label: 'Stage' },
  { value: 'emploi', label: 'Emploi' },
  { value: 'alternance', label: 'Alternance' },
];

const domaineOptions = [
  { value: '', label: 'Tous les domaines' },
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

const JobFilters: React.FC<Props> = ({ filters, onChange, onReset }) => {
  const hasFilters = filters.search || filters.type_offre || filters.domaine || filters.localisation;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Filtres</h3>
        {hasFilters && (
          <button onClick={onReset} className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
            <X size={14} /> Réinitialiser
          </button>
        )}
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Rechercher une offre..."
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Type d'offre</label>
        <select
          value={filters.type_offre}
          onChange={(e) => onChange({ ...filters, type_offre: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
        >
          {typeOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Domaine</label>
        <select
          value={filters.domaine}
          onChange={(e) => onChange({ ...filters, domaine: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
        >
          {domaineOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Localisation</label>
        <input
          type="text"
          placeholder="Ville ou région..."
          value={filters.localisation}
          onChange={(e) => onChange({ ...filters, localisation: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
        />
      </div>
    </div>
  );
};

export default JobFilters;
