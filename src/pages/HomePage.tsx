import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, TrendingUp, ShoppingBag, ArrowRight, Package, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useProducts } from '../hooks/useProducts';
import { useMarketPrices } from '../hooks/useMarketPrices';
import { useOrders } from '../hooks/useOrders';
import { formatPrice } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';
import type { Product, MarketPrice } from '../types';


export function HomePage() {
  const { profile } = useAuth();
  const { t, locale } = useLanguage();
  const { products, loading: pLoading, fetchProducts, fetchMyProducts } = useProducts();
  const { prices, loading: mLoading, fetchPrices } = useMarketPrices();
  const { orders, fetchOrders } = useOrders();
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
    if (profile) fetchOrders(profile.id, profile.role as 'farmer' | 'buyer');
  }, [profile, fetchMyProducts, fetchProducts, fetchPrices, fetchOrders]);

  useEffect(() => { setRecentProducts(products.slice(0, 6)); }, [products]);
  useEffect(() => { setTodayPrices(prices.slice(0, 6)); }, [prices]);

  const isFarmer = profile?.role === 'farmer';
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const activeOrders = orders.filter(o => ['pending', 'confirmed'].includes(o.status)).length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? '☀️' : hour < 18 ? '🌤️' : '🌙';

  return (
    <div style={{ paddingBottom: 80 }}>
      {/* Hero banner */}
      <div className="bg-gradient-to-br from-green-600 to-green-800 p-5 px-4 pb-7 text-white relative overflow-hidden">
        <div className="absolute -right-5 -top-5 w-36 h-36 bg-white/6 rounded-full" />
        <div className="absolute right-10 -bottom-8 w-20 h-20 bg-white/4 rounded-full" />
        <p className="text-xs opacity-80 mb-1">
          {greeting} {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h2 className="text-xl font-bold leading-tight">
          {t('welcome', { name: profile?.full_name?.split(' ')[0] || '' })} 👋
        </h2>
        <p className="text-xs opacity-75 mt-1">
          {isFarmer ? '🌱 Agriculteur' : '🛒 Acheteur'} · {profile?.location}
        </p>

        {/* Stats rapides */}
        <div className="flex gap-2.5 mt-5">
          <div className="flex-1 bg-white/15 rounded-xl p-2.5 backdrop-blur-md">
            <div className="text-xl font-bold">{products.length}</div>
            <div className="text-xs opacity-85">
              {isFarmer ? 'Mes produits' : 'Disponibles'}
            </div>
          </div>
          <div className="flex-1 bg-white/15 rounded-xl p-2.5 backdrop-blur-md">
            <div className="text-xl font-bold">{activeOrders}</div>
            <div className="text-xs opacity-85">Commandes actives</div>
          </div>
          <div className={`flex-1 rounded-xl p-2.5 backdrop-blur-md ${pendingOrders > 0 ? 'bg-yellow-400/25 border border-yellow-400/4' : 'bg-white/15'}`}>
            <div className="text-xl font-bold">{pendingOrders}</div>
            <div className="text-xs opacity-85">En attente</div>
          </div>
        </div>
      </div>

      <div className="p-4 pt-0 flex flex-col gap-5">
        {/* Alerte commandes en attente */}
        {pendingOrders > 0 && (
          <button
            onClick={() => navigate('/orders')}
            className="touchable flex items-center gap-2.5 bg-yellow-50 border border-yellow-300 rounded-xl p-3 w-full cursor-pointer text-left"
          >
            <AlertCircle size={18} color="#d97706" />
            <span className="flex-1 text-xs text-amber-800 font-medium">
              {pendingOrders} commande{pendingOrders > 1 ? 's' : ''} en attente de traitement
            </span>
            <ArrowRight size={16} color="#d97706" />
          </button>
        )}

        {/* CTA Farmer */}
        {isFarmer && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => navigate('/my-products/add')}
              className="touchable bg-gradient-to-br from-green-600 to-green-700 text-white border-none rounded-xl p-4 w-full text-sm font-semibold cursor-pointer shadow-lg shadow-green-600/35"
            >
              <Plus size={20} />
              {t('add_product')}
            </button>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-4">
              <div className="flex flex-col gap-2 mb-3">
                <p className="text-sm font-semibold">{t('producer_section_title')}</p>
                <p className="text-sm text-gray-500">{t('producer_section_subtitle')}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/my-products')}
                  className="touchable rounded-2xl border border-gray-200 px-3 py-3 text-left text-sm font-medium text-gray-700 bg-gray-50"
                >
                  {t('view_my_products')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/my-products/add')}
                  className="touchable rounded-2xl bg-green-50 border border-green-200 px-3 py-3 text-left text-sm font-medium text-green-700"
                >
                  {t('add_photo_price')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Produits récents */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold">
              <ShoppingBag size={17} color="#16a34a" />
              {isFarmer ? t('my_products') : t('browse_products')}
            </h3>
            <button
              onClick={() => navigate(isFarmer ? '/my-products' : '/products')}
              className="touchable flex items-center gap-1 text-green-600 text-sm font-medium bg-none border-none cursor-pointer"
            >
              Tout voir <ArrowRight size={14} />
            </button>
          </div>

          {pLoading ? (
            <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
              {[1,2,3].map(i => (
                <div key={i} className="pulse" style={{
                  minWidth: 140, height: 180,
                  background: '#f3f4f6', borderRadius: 14, flexShrink: 0,
                }} />
              ))}
            </div>
          ) : recentProducts.length === 0 ? (
            <div className="text-center p-8 bg-white rounded-xl text-gray-400 text-sm">
              <Package size={40} className="mx-auto mb-2 opacity-30" />
              <p>{t('no_products')}</p>
            </div>
          ) : (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {recentProducts.map(p => (
                <div
                  key={p.id}
                  className="touchable min-w-36 bg-white rounded-xl overflow-hidden flex-shrink-0 shadow-sm border border-green-50 cursor-pointer"
                  onClick={() => navigate(isFarmer ? `/my-products/${p.id}/edit` : `/products/${p.id}`)}
                >
                  {p.photo_url ? (
                    <img src={p.photo_url} alt="" className="w-full h-24 object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-24 bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center text-3xl">
                      🌿
                    </div>
                  )}
                  <div className="p-2 px-2.5 pb-2.5">
                    <p className="text-xs text-gray-500 mb-0.5">
                      {CROP_LABELS[p.crop_type]?.[locale] || p.crop_type}
                    </p>
                    <p className="text-sm font-semibold overflow-hidden text-ellipsis whitespace-nowrap">
                      {p.title}
                    </p>
                    <p className="text-sm text-green-600 font-bold mt-1">
                      {formatPrice(p.price_per_unit)}<span className="font-normal text-xs text-gray-500">/{p.unit}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Prix du marché */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold">
              <TrendingUp size={17} color="#16a34a" />
              {t('today_prices')}
            </h3>
            <button
              onClick={() => navigate('/market-prices')}
              className="touchable flex items-center gap-1 text-green-600 text-sm font-medium bg-none border-none cursor-pointer"
            >
              Tout voir <ArrowRight size={14} />
            </button>
          </div>

          <div className="bg-white rounded-xl overflow-hidden shadow-sm">
            {mLoading ? (
              <div className="p-4">
                {[1,2,3].map(i => (
                  <div key={i} className="pulse h-4 bg-gray-100 rounded mb-3" style={{ width: i === 3 ? '60%' : '100%' }} />
                ))}
              </div>
            ) : todayPrices.length === 0 ? (
              <p className="p-5 text-center text-gray-400 text-sm">
                {t('no_results')}
              </p>
            ) : (
              todayPrices.map((mp, i) => (
                <div key={mp.id} className={`flex justify-between items-center p-3 ${i < todayPrices.length - 1 ? 'border-b border-gray-50' : ''}`}>
                  <div>
                    <span className="text-sm font-medium">
                      {CROP_LABELS[mp.crop_type]?.[locale] || mp.crop_type}
                    </span>
                    <span className="text-xs text-gray-400 ml-1.5">{mp.market_name}</span>
                  </div>
                  <span className="text-sm font-bold text-green-600">
                    {formatPrice(mp.price_per_kg)}<span className="font-normal text-xs text-gray-500">/kg</span>
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}