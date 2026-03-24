import { useLocation, useNavigate } from 'react-router-dom';
import { Home, ShoppingBag, ClipboardList, User, Sprout } from 'lucide-react';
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
        { path: '/profile', icon: User, label: t('profile') },
      ]
    : [
        { path: '/', icon: Home, label: t('home') },
        { path: '/products', icon: ShoppingBag, label: t('browse_products') },
        { path: '/orders', icon: ClipboardList, label: t('orders') },
        { path: '/profile', icon: User, label: t('profile') },
      ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around">
        {tabs.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center py-2 px-3 min-w-0 flex-1 ${
                active ? 'text-green-600' : 'text-gray-500'
              }`}
            >
              <Icon size={22} />
              <span className="text-[10px] mt-1 truncate">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
