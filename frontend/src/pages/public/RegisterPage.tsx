import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, Eye, EyeOff } from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';

const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    role: 'candidat',
    first_name: '',
    last_name: '',
    email: '',
    username: '',
    password: '',
    password2: '',
    company_name: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (form.password !== form.password2) {
      setErrors({ password2: 'Les mots de passe ne correspondent pas' });
      return;
    }

    setLoading(true);
    try {
      const data: Record<string, any> = {
        role: form.role,
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        username: form.username,
        password: form.password,
      };
      if (form.role === 'entreprise') {
        data.company_name = form.company_name;
      }
      await register(data);
      toast.success('Inscription réussie !');
      navigate(form.role === 'candidat' ? '/candidat' : '/entreprise');
    } catch (err: any) {
      const data = err.response?.data;
      if (data && typeof data === 'object') {
        const newErrors: Record<string, string> = {};
        Object.entries(data).forEach(([key, val]) => {
          newErrors[key] = Array.isArray(val) ? val[0] : String(val);
        });
        setErrors(newErrors);
      } else {
        setErrors({ general: 'Une erreur est survenue lors de l\'inscription' });
      }
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 bg-gray-50">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-2xl mb-4">
            <Briefcase size={32} className="text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Inscription</h1>
          <p className="text-gray-500 mt-1">Créez votre compte StageConnect</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {errors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Je suis</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'candidat' })}
                  className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    form.role === 'candidat'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  Un candidat
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'entreprise' })}
                  className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    form.role === 'entreprise'
                      ? 'border-secondary-500 bg-secondary-50 text-secondary-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  Une entreprise
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input label="Prénom" name="first_name" value={form.first_name} onChange={set('first_name')} error={errors.first_name} required />
              <Input label="Nom" name="last_name" value={form.last_name} onChange={set('last_name')} error={errors.last_name} required />
            </div>

            <Input label="Email" name="email" type="email" value={form.email} onChange={set('email')} error={errors.email} required />
            <Input label="Nom d'utilisateur" name="username" value={form.username} onChange={set('username')} error={errors.username} required />

            {form.role === 'entreprise' && (
              <Input label="Nom de l'entreprise" name="company_name" value={form.company_name} onChange={set('company_name')} error={errors.company_name} required />
            )}

            <div className="relative">
              <Input
                label="Mot de passe"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={set('password')}
                error={errors.password}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <Input
              label="Confirmer le mot de passe"
              name="password2"
              type="password"
              value={form.password2}
              onChange={set('password2')}
              error={errors.password2}
              required
            />

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Créer mon compte
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Déjà un compte ?{' '}
            <Link to="/connexion" className="text-primary-600 hover:text-primary-700 font-medium">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
