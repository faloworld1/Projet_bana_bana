import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';

export function TopBar() {
  const { locale, setLocale } = useLanguage();
  const { profile } = useAuth();
  const navigate = useNavigate();

  return (
    <header style={{
      background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
      color: 'white',
      padding: '12px 16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 2px 8px rgba(21,128,61,0.3)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 34, height: 34,
          background: 'rgba(255,255,255,0.2)',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 800, fontSize: 14, letterSpacing: '-0.5px',
        }}>
          BB
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, lineHeight: 1 }}>Bana-Bana</div>
          {profile?.location && (
            <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>{profile.location}</div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={() => setLocale(locale === 'fr' ? 'wo' : 'fr')}
          style={{
            background: 'rgba(255,255,255,0.2)',
            border: '1px solid rgba(255,255,255,0.3)',
            color: 'white',
            padding: '4px 10px',
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
        >
          {locale === 'fr' ? '🇸🇳 WO' : '🇫🇷 FR'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          style={{
            background: 'rgba(255,255,255,0.15)',
            border: 'none',
            color: 'white',
            width: 34, height: 34,
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            position: 'relative',
          }}
        >
          <Bell size={18} />
          <span style={{
            position: 'absolute', top: 6, right: 6,
            width: 8, height: 8,
            background: '#fbbf24',
            borderRadius: '50%',
            border: '1.5px solid #15803d',
          }} />
        </button>
      </div>
    </header>
  );
}