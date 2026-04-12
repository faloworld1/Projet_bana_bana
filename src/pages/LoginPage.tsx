import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';

export function LoginPage() {
  const { signIn } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error: err } = await signIn(email, password);
    if (err) { setError(err); setLoading(false); }
    else navigate('/');
  };

  return (
    <div style={{ minHeight: '100dvh', background: '#f0fdf4', display: 'flex', flexDirection: 'column' }}>
      {/* Header décoratif */}
      <div style={{
        background: 'linear-gradient(135deg, #16a34a 0%, #166534 100%)',
        padding: '48px 24px 60px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', right: -40, top: -40,
          width: 200, height: 200,
          background: 'rgba(255,255,255,0.05)', borderRadius: '50%',
        }} />
        <div style={{
          width: 72, height: 72,
          background: 'rgba(255,255,255,0.2)',
          borderRadius: 20, margin: '0 auto 16px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 32, fontWeight: 800, color: 'white',
          boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
        }}>
          BB
        </div>
        <h1 style={{ color: 'white', fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Bana-Bana</h1>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14 }}>
          La plateforme des agriculteurs sénégalais
        </p>
      </div>

      {/* Formulaire */}
      <div style={{
        flex: 1, background: 'white',
        borderRadius: '24px 24px 0 0',
        marginTop: -20,
        padding: '28px 24px',
      }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>{t('login')}</h2>
        <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 24 }}>
          Connectez-vous à votre compte
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: 10, padding: '10px 14px',
              color: '#dc2626', fontSize: 13,
            }}>
              {error}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('email')}
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)} required
                style={{
                  width: '100%', padding: '12px 12px 12px 38px',
                  border: '1.5px solid #e5e7eb', borderRadius: 12,
                  fontSize: 15, background: '#f9fafb',
                  transition: 'border-color 0.2s',
                }}
                placeholder="exemple@email.com"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('password')}
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                type={showPwd ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)} required
                style={{
                  width: '100%', padding: '12px 44px 12px 38px',
                  border: '1.5px solid #e5e7eb', borderRadius: 12,
                  fontSize: 15, background: '#f9fafb',
                }}
                placeholder="••••••••"
              />
              <button
                type="button" onClick={() => setShowPwd(!showPwd)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af',
                }}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit" disabled={loading}
            style={{
              background: loading ? '#86efac' : 'linear-gradient(135deg, #16a34a, #15803d)',
              color: 'white', border: 'none', borderRadius: 14,
              padding: '15px', fontSize: 16, fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
              marginTop: 4,
              transition: 'opacity 0.2s',
            }}
          >
            {loading ? '⏳ ' + t('loading') : t('login')}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: '#6b7280' }}>
          {t('no_account')}{' '}
          <Link to="/register" style={{ color: '#16a34a', fontWeight: 600, textDecoration: 'none' }}>
            {t('register')}
          </Link>
        </p>
      </div>
    </div>
  );
}