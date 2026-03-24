import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sprout, ShoppingCart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { LOCATIONS } from '../lib/constants';

export function RegisterPage() {
  const { signUp } = useAuth();
  const { t, locale } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', email: '', password: '', phone: '', location: LOCATIONS[0], role: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.role) { setError(t('select_role')); return; }
    setLoading(true);
    setError('');
    const { error: err } = await signUp(form.email, form.password, {
      full_name: form.full_name,
      phone: form.phone || null,
      role: form.role,
      location: form.location,
      preferred_language: locale,
    });
    if (err) { setError(err); setLoading(false); }
    else navigate('/');
  };

  return (
    <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center mb-6">{t('register')}</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>}

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">{t('select_role')}</label>
            <div className="grid grid-cols-2 gap-3">
              {(['farmer', 'buyer'] as const).map(role => (
                <button
                  key={role}
                  type="button"
                  onClick={() => set('role', role)}
                  className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 transition-colors ${
                    form.role === role ? 'border-green-600 bg-green-50' : 'border-gray-200'
                  }`}
                >
                  {role === 'farmer' ? <Sprout size={28} className="text-green-600" /> : <ShoppingCart size={28} className="text-green-600" />}
                  <span className="text-sm font-medium">{t(`role_${role}`)}</span>
                </button>
              ))}
            </div>
          </div>

          <Input label={t('full_name')} value={form.full_name} onChange={e => set('full_name', e.target.value)} required />
          <Input label={t('email')} type="email" value={form.email} onChange={e => set('email', e.target.value)} required />
          <Input label={t('password')} type="password" value={form.password} onChange={e => set('password', e.target.value)} required minLength={6} />
          <Input label={t('phone')} type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="77 123 45 67" />
          <Select
            label={t('location')}
            value={form.location}
            onChange={e => set('location', e.target.value)}
            options={LOCATIONS.map(l => ({ value: l, label: l }))}
          />

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? t('loading') : t('register')}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          {t('has_account')}{' '}
          <Link to="/login" className="text-green-600 font-medium">{t('login')}</Link>
        </p>
      </div>
    </div>
  );
}
