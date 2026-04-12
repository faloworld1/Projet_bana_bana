import { useLocation, useNavigate } from 'react-router-dom';
import { Home, ShoppingBag, ClipboardList, User, Sprout, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export function BottomNav() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const isFarmer = profile?.role === 'farmer';

  const tabs = isFarmer
    ? [
        { path: '/', icon: Home, label: t('home') },
        { path: '/my-products', icon: Sprout, label: t('my_products') },
        { path: '/orders', icon: ClipboardList, label: t('orders') },
        { path: '/market-prices', icon: TrendingUp, label: t('market_prices') },
        { path: '/profile', icon: User, label: t('profile') },
      ]
    : [
        { path: '/', icon: Home, label: t('home') },
        { path: '/products', icon: ShoppingBag, label: t('browse_products') },
        { path: '/orders', icon: ClipboardList, label: t('orders') },
        { path: '/market-prices', icon: TrendingUp, label: t('market_prices') },
        { path: '/profile', icon: User, label: t('profile') },
      ];

  return (
    <nav className="bottom-nav" style={{
      position: 'fixed',
      bottom: 0, left: 0, right: 0,
      maxWidth: 430,
      margin: '0 auto',
      background: 'white',
      borderTop: '1px solid #f0fdf4',
      boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
      zIndex: 100,
      display: 'flex',
    }}>
      {tabs.map(({ path, icon: Icon, label }) => {
        const isActive = path === '/'
          ? location.pathname === '/'
          : location.pathname.startsWith(path);
        return (
          <button
            key={path}
            type="button"
            onClick={() => navigate(path)}
            className="touchable"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px 4px 10px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: isActive ? '#16a34a' : '#9ca3af',
              position: 'relative',
            }}
          >
            {isActive && (
              <span style={{
                position: 'absolute',
                top: 0, left: '50%',
                transform: 'translateX(-50%)',
                width: 32, height: 3,
                background: '#16a34a',
                borderRadius: '0 0 4px 4px',
              }} />
            )}
            <div style={{
              background: isActive ? '#f0fdf4' : 'transparent',
              borderRadius: 10,
              padding: '5px 10px',
              transition: 'background 0.2s',
            }}>
              <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
            </div>
            <span style={{
              fontSize: 10,
              marginTop: 2,
              fontWeight: isActive ? 600 : 400,
              letterSpacing: '-0.2px',
            }}>
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}