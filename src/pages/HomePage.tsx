import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, TrendingUp, ShoppingBag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useProducts } from '../hooks/useProducts';
import { useMarketPrices } from '../hooks/useMarketPrices';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import { formatPrice } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';
import type { Product, MarketPrice } from '../types';

export function HomePage() {
  const { profile } = useAuth();
  const { t, locale } = useLanguage();
  const { products, loading: pLoading, fetchProducts, fetchMyProducts } = useProducts();
  const { prices, loading: mLoading, fetchPrices } = useMarketPrices();
  const navigate = useNavigate();
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [todayPrices, setTodayPrices] = useState<MarketPrice[]>([]);

  useEffect(() => {
    if (profile?.role === 'farmer') {
      fetchMyProducts(profile.id);
    } else {
      fetchProducts();
    }
    fetchPrices(new Date().toISOString().split('T')[0]);
  }, [profile, fetchProducts, fetchMyProducts, fetchPrices]);

  useEffect(() => { setRecentProducts(products.slice(0, 4)); }, [products]);
  useEffect(() => { setTodayPrices(prices.slice(0, 6)); }, [prices]);

  const isFarmer = profile?.role === 'farmer';

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-lg font-semibold">{t('welcome', { name: profile?.full_name || '' })}</h2>

      {isFarmer && (
        <Button onClick={() => navigate('/my-products/add')} className="w-full">
          <Plus size={18} /> {t('add_product')}
        </Button>
      )}

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium flex items-center gap-2">
            <ShoppingBag size={18} /> {isFarmer ? t('my_products') : t('browse_products')}
          </h3>
          <button onClick={() => navigate(isFarmer ? '/my-products' : '/products')} className="text-sm text-green-600">
            {'→'}
          </button>
        </div>
        {pLoading ? <Spinner /> : (
          <div className="grid grid-cols-2 gap-3">
            {recentProducts.map(p => (
              <Card key={p.id} onClick={() => navigate(isFarmer ? `/my-products/${p.id}/edit` : `/products/${p.id}`)}>
                {p.photo_url && <img src={p.photo_url} alt="" className="w-full h-24 object-cover" loading="lazy" />}
                <div className="p-2">
                  <p className="text-xs text-gray-500">{CROP_LABELS[p.crop_type]?.[locale] || p.crop_type}</p>
                  <p className="text-sm font-medium truncate">{p.title}</p>
                  <p className="text-sm text-green-700 font-semibold">{formatPrice(p.price_per_unit)}/{p.unit}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium flex items-center gap-2">
            <TrendingUp size={18} /> {t('today_prices')}
          </h3>
          <button onClick={() => navigate('/market-prices')} className="text-sm text-green-600">
            {'→'}
          </button>
        </div>
        {mLoading ? <Spinner /> : (
          <Card>
            <div className="divide-y">
              {todayPrices.map(mp => (
                <div key={mp.id} className="flex justify-between px-3 py-2 text-sm">
                  <span>{CROP_LABELS[mp.crop_type]?.[locale] || mp.crop_type}</span>
                  <span className="font-medium">{formatPrice(mp.price_per_kg)}/kg</span>
                </div>
              ))}
              {todayPrices.length === 0 && (
                <p className="px-3 py-4 text-sm text-gray-400 text-center">{t('no_results')}</p>
              )}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
