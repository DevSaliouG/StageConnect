import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Briefcase, Building2, Users, ArrowRight } from 'lucide-react';
import { jobsAPI } from '../../services/api';
import { Job } from '../../types';
import JobCard from '../../components/jobs/JobCard';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState({ jobs: 0, companies: 0, candidates: 0 });

  useEffect(() => {
    jobsAPI.getAll().then((res) => {
      const jobs = Array.isArray(res.data) ? res.data : res.data.results || [];
      setFeaturedJobs(jobs.slice(0, 6));
      setStats((s) => ({ ...s, jobs: jobs.length }));
    }).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/offres?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3QgZmlsbD0idXJsKCNnKSIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIvPjwvc3ZnPg==')] opacity-50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight">
              Trouvez le stage ou l'emploi <br className="hidden sm:block" />
              <span className="text-primary-200">qui lance votre carrière</span>
            </h1>
            <p className="text-lg text-primary-100 mb-10">
              StageConnect met en relation les talents du numérique avec les entreprises qui recrutent.
              Stages, alternances et emplois dans tous les domaines de l'informatique.
            </p>

            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Titre, compétence ou entreprise..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 shadow-lg"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors shadow-lg flex items-center justify-center gap-2"
              >
                <Search size={18} />
                Rechercher
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-100 rounded-2xl mb-3">
                <Briefcase size={24} className="text-primary-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.jobs}+</p>
              <p className="text-sm text-gray-500 mt-1">Offres disponibles</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-secondary-100 rounded-2xl mb-3">
                <Building2 size={24} className="text-secondary-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">50+</p>
              <p className="text-sm text-gray-500 mt-1">Entreprises partenaires</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-purple-100 rounded-2xl mb-3">
                <Users size={24} className="text-purple-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">200+</p>
              <p className="text-sm text-gray-500 mt-1">Candidats inscrits</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      {featuredJobs.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Offres récentes</h2>
                <p className="text-gray-500 mt-1">Découvrez les dernières opportunités publiées</p>
              </div>
              <button
                onClick={() => navigate('/offres')}
                className="hidden sm:flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium text-sm"
              >
                Voir toutes les offres <ArrowRight size={16} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
            <div className="sm:hidden mt-6 text-center">
              <button
                onClick={() => navigate('/offres')}
                className="text-primary-600 font-medium text-sm flex items-center gap-2 mx-auto"
              >
                Voir toutes les offres <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl p-8">
              <div className="w-12 h-12 bg-primary-200 rounded-xl flex items-center justify-center mb-4">
                <Users size={24} className="text-primary-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Vous êtes candidat ?</h3>
              <p className="text-gray-600 mb-6">
                Créez votre profil, uploadez votre CV et postulez aux offres qui correspondent à vos compétences.
              </p>
              <button
                onClick={() => navigate('/inscription')}
                className="px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors text-sm"
              >
                Créer mon compte
              </button>
            </div>

            <div className="bg-gradient-to-br from-secondary-50 to-secondary-100 rounded-2xl p-8">
              <div className="w-12 h-12 bg-secondary-200 rounded-xl flex items-center justify-center mb-4">
                <Building2 size={24} className="text-secondary-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Vous êtes une entreprise ?</h3>
              <p className="text-gray-600 mb-6">
                Publiez vos offres de stage et d'emploi, consultez les candidatures et trouvez vos futurs talents.
              </p>
              <button
                onClick={() => navigate('/inscription')}
                className="px-5 py-2.5 bg-secondary-600 text-white rounded-lg font-medium hover:bg-secondary-700 transition-colors text-sm"
              >
                Inscrire mon entreprise
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Domains */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Domaines couverts</h2>
          <p className="text-gray-500 mb-8">Des opportunités dans tous les secteurs de l'informatique</p>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              'Développement Web', 'Développement Mobile', 'Data Science',
              'Intelligence Artificielle', 'Cybersécurité', 'DevOps',
              'Cloud Computing', 'Réseaux', 'Design UX/UI', 'Gestion de Projet'
            ].map((domain) => (
              <span key={domain} className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:border-primary-300 hover:text-primary-600 cursor-pointer transition-colors">
                {domain}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
