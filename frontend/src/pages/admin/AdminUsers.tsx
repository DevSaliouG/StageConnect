import React, { useEffect, useState } from 'react';
import { Shield, ShieldOff, Users } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { User } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const roleLabel: Record<string, string> = { candidat: 'Candidat', entreprise: 'Entreprise', admin: 'Admin' };
const roleBadge: Record<string, 'primary' | 'success' | 'purple'> = { candidat: 'primary', entreprise: 'success', admin: 'purple' };

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchUsers = () => {
    const params: Record<string, string> = {};
    if (filter) params.role = filter;
    adminAPI.getUsers(params)
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data.results || [];
        setUsers(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchUsers(); }, [filter]);

  const handleSuspend = async (user: User) => {
    try {
      await adminAPI.suspendUser(user.id);
      toast.success(user.is_suspended ? 'Compte réactivé' : 'Compte suspendu');
      fetchUsers();
    } catch {
      toast.error('Erreur lors de la modification');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h1>
          <p className="text-gray-500 mt-1">{users.length} utilisateur{users.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-2">
          {['', 'candidat', 'entreprise', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filter === r ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {r ? roleLabel[r] : 'Tous'}
            </button>
          ))}
        </div>
      </div>

      {users.length === 0 ? (
        <Card className="p-12 text-center">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucun utilisateur trouvé</p>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Nom</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Rôle</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Statut</th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-primary-700">{u.first_name?.[0]}{u.last_name?.[0]}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{u.first_name} {u.last_name}</p>
                          <p className="text-xs text-gray-400">@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">{u.email}</td>
                    <td className="px-5 py-4">
                      <Badge variant={roleBadge[u.role] || 'gray'}>{roleLabel[u.role] || u.role}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={u.is_suspended ? 'danger' : 'success'}>
                        {u.is_suspended ? 'Suspendu' : 'Actif'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleSuspend(u)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            u.is_suspended
                              ? 'bg-green-50 text-green-700 hover:bg-green-100'
                              : 'bg-red-50 text-red-700 hover:bg-red-100'
                          }`}
                        >
                          {u.is_suspended ? <Shield size={14} /> : <ShieldOff size={14} />}
                          {u.is_suspended ? 'Réactiver' : 'Suspendre'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default AdminUsers;
