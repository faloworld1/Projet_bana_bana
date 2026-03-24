import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { LOCATIONS } from '../lib/constants';
import { supabase } from '../lib/supabase';

export function ProfilePage() {
  const { profile, signOut, refreshProfile } = useAuth();
  const { t, locale, setLocale } = useLanguage();
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    location: profile?.location || LOCATIONS[0],
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const set = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: form.full_name,
      phone: form.phone || null,
      location: form.location,
      preferred_language: locale,
    }).eq('id', profile.id);
    setSaving(false);
    if (error) setMessage(error.message);
    else { setMessage(t('saved')); refreshProfile(); }
  };

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-lg font-semibold">{t('profile')}</h2>

      <div className="space-y-4">
        {message && <div className="text-sm text-green-700 bg-green-50 p-2 rounded">{message}</div>}
        <Input label={t('full_name')} value={form.full_name} onChange={e => set('full_name', e.target.value)} />
        <Input label={t('phone')} type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} />
        <Select label={t('location')} value={form.location} onChange={e => set('location', e.target.value)} options={LOCATIONS.map(l => ({ value: l, label: l }))} />

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">{t('language')}</label>
          <div className="flex gap-2">
            {(['fr', 'wo'] as const).map(l => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className={`flex-1 py-3 rounded-lg border-2 font-medium text-sm ${locale === l ? 'border-green-600 bg-green-50 text-green-700' : 'border-gray-200'}`}
              >
                {l === 'fr' ? 'Francais' : 'Wolof'}
              </button>
            ))}
          </div>
        </div>

        <Button onClick={handleSave} disabled={saving} className="w-full">
          {saving ? t('loading') : t('save')}
        </Button>
      </div>

      <Button variant="danger" onClick={signOut} className="w-full">
        <LogOut size={16} /> {t('logout')}
      </Button>
    </div>
  );
}
