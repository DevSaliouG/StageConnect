import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, ChevronDown, User, LogOut, LayoutDashboard, Briefcase } from 'lucide-react';
import Badge from '../common/Badge';

const roleLabel: Record<string, string> = {
  candidat: 'Candidat',
  entreprise: 'Entreprise',
  admin: 'Administrateur',
};

const roleBadgeVariant = (role: string): 'primary' | 'success' | 'purple' => {
  switch (role) {
    case 'candidat': return 'primary';
    case 'entreprise': return 'success';
    case 'admin': return 'purple';
    default: return 'primary';
  }
};

const dashboardPath = (role: string): string => {
  switch (role) {
    case 'candidat': return '/candidat';
    case 'entreprise': return '/entreprise';
    case 'admin': return '/admin';
    default: return '/';
  }
};

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
    setMobileOpen(false);
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <Briefcase className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">Stage<span className="text-primary-600">Connect</span></span>
            </Link>
            <div className="hidden md:flex items-center ml-10 gap-1">
              <Link to="/" className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50">
                Accueil
              </Link>
              <Link to="/offres" className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50">
                Offres
              </Link>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated && user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-primary-700">
                      {user.first_name?.[0]}{user.last_name?.[0]}
                    </span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-900">{user.first_name} {user.last_name}</p>
                  </div>
                  <Badge variant={roleBadgeVariant(user.role)}>{roleLabel[user.role]}</Badge>
                  <ChevronDown size={16} className="text-gray-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                    <Link
                      to={dashboardPath(user.role)}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <LayoutDashboard size={16} />
                      Tableau de bord
                    </Link>
                    {user.role !== 'admin' && (
                      <Link
                        to={`/${user.role}/profil`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <User size={16} />
                        Mon profil
                      </Link>
                    )}
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                    >
                      <LogOut size={16} />
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/connexion"
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 rounded-lg hover:bg-gray-50"
                >
                  Connexion
                </Link>
                <Link
                  to="/inscription"
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Inscription
                </Link>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg hover:bg-gray-100">
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-3 space-y-1">
            <Link to="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-gray-600 hover:bg-gray-50">Accueil</Link>
            <Link to="/offres" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-gray-600 hover:bg-gray-50">Offres</Link>
            {isAuthenticated && user ? (
              <>
                <Link to={dashboardPath(user.role)} onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-gray-600 hover:bg-gray-50">Tableau de bord</Link>
                <button onClick={handleLogout} className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium text-red-600 hover:bg-red-50">Déconnexion</button>
              </>
            ) : (
              <>
                <Link to="/connexion" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-gray-600 hover:bg-gray-50">Connexion</Link>
                <Link to="/inscription" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-white bg-primary-600 hover:bg-primary-700 text-center">Inscription</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
