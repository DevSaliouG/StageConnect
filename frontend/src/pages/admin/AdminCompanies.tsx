import React, { useEffect, useState } from 'react';
import { Building2, MapPin, Globe } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { Company } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminCompanies: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getCompanies()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data.results || [];
        setCompanies(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Entreprises</h1>
        <p className="text-gray-500 mt-1">{companies.length} entreprise{companies.length !== 1 ? 's' : ''} inscrite{companies.length !== 1 ? 's' : ''}</p>
      </div>

      {companies.length === 0 ? (
        <Card className="p-12 text-center">
          <Building2 size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucune entreprise inscrite</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Building2 size={24} className="text-secondary-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900">{c.nom}</h3>
                  {c.secteur && <Badge variant="gray" className="mt-1">{c.secteur}</Badge>}
                  {c.description && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">{c.description}</p>
                  )}
                  <div className="flex flex-wrap gap-3 mt-3 text-xs text-gray-500">
                    {c.ville && (
                      <span className="flex items-center gap-1"><MapPin size={12} /> {c.ville}</span>
                    )}
                    {c.taille && (
                      <span>{c.taille} employés</span>
                    )}
                    {c.site_web && (
                      <span className="flex items-center gap-1"><Globe size={12} /> {c.site_web}</span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCompanies;
