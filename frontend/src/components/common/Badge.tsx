import React from 'react';

interface Props {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'gray';
  className?: string;
}

const variants = {
  primary: 'bg-primary-100 text-primary-800',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
  purple: 'bg-purple-100 text-purple-800',
  gray: 'bg-gray-100 text-gray-800',
};

const Badge: React.FC<Props> = ({ children, variant = 'primary', className = '' }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
    {children}
  </span>
);

export default Badge;

export const statusBadgeVariant = (status: string): Props['variant'] => {
  switch (status) {
    case 'en_attente': return 'warning';
    case 'en_cours': return 'info';
    case 'preselectionne': return 'purple';
    case 'accepte': return 'success';
    case 'refuse': return 'danger';
    default: return 'gray';
  }
};

export const statusLabel = (status: string): string => {
  switch (status) {
    case 'en_attente': return 'En attente';
    case 'en_cours': return "En cours d'examen";
    case 'preselectionne': return 'Présélectionné';
    case 'accepte': return 'Accepté';
    case 'refuse': return 'Refusé';
    default: return status;
  }
};

export const typeLabel = (type: string): string => {
  switch (type) {
    case 'stage': return 'Stage';
    case 'emploi': return 'Emploi';
    case 'alternance': return 'Alternance';
    default: return type;
  }
};

export const typeBadgeVariant = (type: string): Props['variant'] => {
  switch (type) {
    case 'stage': return 'info';
    case 'emploi': return 'success';
    case 'alternance': return 'purple';
    default: return 'gray';
  }
};
