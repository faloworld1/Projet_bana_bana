import { useState } from 'react';
import { LogOut, User, Phone, MapPin, Globe, ChevronRight, Star, Package, ShoppingBag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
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
  const [editMode, setEditMode] = useState(false);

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
    else {
      setMessage(t('saved'));
      refreshProfile();
      setEditMode(false);
      setTimeout(() => setMessage(''), 2000);
    }
  };

  const initials = profile?.full_name
    ?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'BB';

  const roleLabel = profile?.role === 'farmer' ? '🌱 Agriculteur' : profile?.role === 'buyer' ? '🛒 Acheteur' : '⚙️ Admin';

  return (
    <div style={{ paddingBottom: 80 }}>
      {/* Header profil */}
      <div style={{
        background: 'linear-gradient(135deg, #16a34a 0%, #166534 100%)',
        padding: '28px 16px 48px',
        textAlign: 'center',
        position: 'relative',
      }}>
        <div style={{
          width: 80, height: 80,
          background: 'rgba(255,255,255,0.25)',
          borderRadius: '50%', margin: '0 auto 12px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, fontWeight: 700, color: 'white',
          border: '3px solid rgba(255,255,255,0.4)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
        }}>
          {initials}
        </div>
        <h2 style={{ color: 'white', fontSize: 20, fontWeight: 700, marginBottom: 4 }}>{profile?.full_name}</h2>
        <span style={{
          background: 'rgba(255,255,255,0.2)', color: 'white',
          padding: '3px 12px', borderRadius: 20, fontSize: 12,
        }}>
          {roleLabel}
        </span>
      </div>

      <div style={{ padding: '0 16px', marginTop: -24 }}>
        {/* Card infos */}
        <div style={{
          background: 'white', borderRadius: 16,
          boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
          marginBottom: 16, overflow: 'hidden',
        }}>
          {message && (
            <div style={{
              background: '#f0fdf4', borderBottom: '1px solid #dcfce7',
              padding: '10px 16px', color: '#15803d', fontSize: 13,
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              ✅ {message}
            </div>
          )}

          {editMode ? (
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, color: '#6b7280', fontWeight: 500, display: 'block', marginBottom: 6 }}>
                  {t('full_name')}
                </label>
                <input
                  value={form.full_name}
                  onChange={e => set('full_name', e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px',
                    border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 14,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: '#6b7280', fontWeight: 500, display: 'block', marginBottom: 6 }}>
                  {t('phone')}
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px',
                    border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 14,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: '#6b7280', fontWeight: 500, display: 'block', marginBottom: 6 }}>
                  {t('location')}
                </label>
                <select
                  value={form.location}
                  onChange={e => set('location', e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px',
                    border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 14,
                  }}
                >
                  {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => setEditMode(false)}
                  style={{
                    flex: 1, padding: '11px', borderRadius: 10,
                    border: '1.5px solid #e5e7eb', background: 'white',
                    fontSize: 14, fontWeight: 500, cursor: 'pointer',
                  }}
                >
                  Annuler
                </button>
                <button
                  onClick={handleSave} disabled={saving}
                  style={{
                    flex: 1, padding: '11px', borderRadius: 10,
                    background: '#16a34a', color: 'white',
                    border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  {saving ? '⏳' : '✅ Enregistrer'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {[
                { icon: User, label: 'Nom', value: profile?.full_name },
                { icon: Phone, label: 'Téléphone', value: profile?.phone || 'Non renseigné' },
                { icon: MapPin, label: 'Localisation', value: profile?.location || 'Non renseignée' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '14px 16px', borderBottom: '1px solid #f9fafb',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={16} color="#16a34a" />
                  </div>
                  <div>
                    <p style={{ fontSize: 11, color: '#9ca3af' }}>{label}</p>
                    <p style={{ fontSize: 14, fontWeight: 500 }}>{value}</p>
                  </div>
                </div>
              ))}
              <button
                onClick={() => setEditMode(true)}
                style={{
                  width: '100%', padding: '14px 16px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#16a34a', fontSize: 14, fontWeight: 600,
                }}
              >
                Modifier le profil <ChevronRight size={16} />
              </button>
            </>
          )}
        </div>

        {/* Langue */}
        <div style={{ background: 'white', borderRadius: 14, padding: '16px', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Globe size={16} color="#16a34a" />
            <span style={{ fontSize: 14, fontWeight: 600 }}>{t('language')}</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['fr', 'wo'] as const).map(l => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                style={{
                  flex: 1, padding: '12px',
                  borderRadius: 12, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                  background: locale === l ? '#f0fdf4' : 'white',
                  border: `2px solid ${locale === l ? '#16a34a' : '#e5e7eb'}`,
                  color: locale === l ? '#15803d' : '#6b7280',
                  transition: 'all 0.2s',
                }}
              >
                {l === 'fr' ? '🇫🇷 Français' : '🇸🇳 Wolof'}
              </button>
            ))}
          </div>
        </div>

        {/* Déconnexion */}
        <button
          onClick={signOut}
          style={{
            width: '100%', padding: '14px',
            background: '#fef2f2', border: '1.5px solid #fecaca',
            borderRadius: 14, color: '#dc2626',
            fontSize: 14, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          <LogOut size={16} /> {t('logout')}
        </button>
      </div>
    </div>
  );
}