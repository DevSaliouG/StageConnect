import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, User, FileText, Briefcase, Building2, Users, BarChart3, PlusCircle, ClipboardList
} from 'lucide-react';

interface SidebarLink {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const candidatLinks: SidebarLink[] = [
  { to: '/candidat', icon: <LayoutDashboard size={18} />, label: 'Tableau de bord' },
  { to: '/candidat/profil', icon: <User size={18} />, label: 'Mon profil' },
  { to: '/candidat/candidatures', icon: <FileText size={18} />, label: 'Mes candidatures' },
  { to: '/offres', icon: <Briefcase size={18} />, label: 'Parcourir les offres' },
];

const entrepriseLinks: SidebarLink[] = [
  { to: '/entreprise', icon: <LayoutDashboard size={18} />, label: 'Tableau de bord' },
  { to: '/entreprise/profil', icon: <Building2 size={18} />, label: 'Profil entreprise' },
  { to: '/entreprise/offres', icon: <Briefcase size={18} />, label: 'Mes offres' },
  { to: '/entreprise/offres/nouvelle', icon: <PlusCircle size={18} />, label: 'Nouvelle offre' },
  { to: '/entreprise/candidatures', icon: <ClipboardList size={18} />, label: 'Candidatures reçues' },
];

const adminLinks: SidebarLink[] = [
  { to: '/admin', icon: <BarChart3 size={18} />, label: 'Tableau de bord' },
  { to: '/admin/utilisateurs', icon: <Users size={18} />, label: 'Utilisateurs' },
  { to: '/admin/entreprises', icon: <Building2 size={18} />, label: 'Entreprises' },
  { to: '/admin/offres', icon: <Briefcase size={18} />, label: 'Offres' },
  { to: '/admin/candidatures', icon: <FileText size={18} />, label: 'Candidatures' },
];

const Sidebar: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;

  const links = user.role === 'candidat' ? candidatLinks
    : user.role === 'entreprise' ? entrepriseLinks
    : adminLinks;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] hidden lg:block">
      <nav className="p-4 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/candidat' || link.to === '/entreprise' || link.to === '/admin'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
