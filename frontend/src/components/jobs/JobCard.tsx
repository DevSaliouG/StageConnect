import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, Building2, Calendar } from 'lucide-react';
import { Job } from '../../types';
import Badge, { typeLabel, typeBadgeVariant } from '../common/Badge';
import Card from '../common/Card';

interface Props {
  job: Job;
}

const JobCard: React.FC<Props> = ({ job }) => {
  const navigate = useNavigate();

  return (
    <Card hover onClick={() => navigate(`/offres/${job.id}`)} className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">{job.titre}</h3>
          <div className="flex items-center gap-1.5 mt-1 text-gray-500">
            <Building2 size={14} />
            <span className="text-sm">{job.company?.nom || 'Entreprise'}</span>
          </div>
        </div>
        <Badge variant={typeBadgeVariant(job.type_offre)}>{typeLabel(job.type_offre)}</Badge>
      </div>

      <p className="text-sm text-gray-600 line-clamp-2 mb-4">{job.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {job.competences_requises?.slice(0, 4).map((comp, i) => (
          <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md">
            {comp}
          </span>
        ))}
        {(job.competences_requises?.length || 0) > 4 && (
          <span className="text-xs text-gray-400">+{job.competences_requises.length - 4}</span>
        )}
      </div>

      <div className="flex items-center gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <MapPin size={12} />
          {job.localisation || 'Non précisé'}
        </div>
        {job.duree && (
          <div className="flex items-center gap-1">
            <Clock size={12} />
            {job.duree}
          </div>
        )}
        <div className="flex items-center gap-1">
          <Calendar size={12} />
          {new Date(job.created_at).toLocaleDateString('fr-FR')}
        </div>
      </div>
    </Card>
  );
};

export default JobCard;
