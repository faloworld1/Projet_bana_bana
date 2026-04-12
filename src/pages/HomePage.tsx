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

function StatCard({ label, value, color, icon }: { label: string; value: string; color: string; icon: string }) {
  return (
    <div style={{
      background: 'white',
      borderRadius: 14,
      padding: '14px 16px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
      border: `1.5px solid ${color}20`,
      flex: 1,
    }}>
      <div style={{ fontSize: 22, marginBottom: 4 }}>{icon}</div>
      <div style={{ fontSize: 18, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>{label}</div>
    </div>
  );
}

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
  }, [profile]);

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
      <div style={{
        background: 'linear-gradient(135deg, #16a34a 0%, #166534 100%)',
        padding: '20px 16px 28px',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', right: -20, top: -20,
          width: 140, height: 140,
          background: 'rgba(255,255,255,0.06)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute', right: 40, bottom: -30,
          width: 80, height: 80,
          background: 'rgba(255,255,255,0.04)',
          borderRadius: '50%',
        }} />
        <p style={{ fontSize: 13, opacity: 0.8, marginBottom: 4 }}>
          {greeting} {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h2 style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>
          {t('welcome', { name: profile?.full_name?.split(' ')[0] || '' })} 👋
        </h2>
        <p style={{ fontSize: 13, opacity: 0.75, marginTop: 4 }}>
          {isFarmer ? '🌱 Agriculteur' : '🛒 Acheteur'} · {profile?.location}
        </p>

        {/* Stats rapides */}
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <div style={{
            flex: 1, background: 'rgba(255,255,255,0.15)', borderRadius: 12,
            padding: '10px 14px', backdropFilter: 'blur(10px)',
          }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{products.length}</div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>
              {isFarmer ? 'Mes produits' : 'Disponibles'}
            </div>
          </div>
          <div style={{
            flex: 1, background: 'rgba(255,255,255,0.15)', borderRadius: 12,
            padding: '10px 14px', backdropFilter: 'blur(10px)',
          }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{activeOrders}</div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>Commandes actives</div>
          </div>
          <div style={{
            flex: 1, background: pendingOrders > 0 ? 'rgba(251,191,36,0.25)' : 'rgba(255,255,255,0.15)',
            borderRadius: 12, padding: '10px 14px', backdropFilter: 'blur(10px)',
            border: pendingOrders > 0 ? '1px solid rgba(251,191,36,0.4)' : 'none',
          }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{pendingOrders}</div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>En attente</div>
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 16px 0', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Alerte commandes en attente */}
        {pendingOrders > 0 && (
          <button
            onClick={() => navigate('/orders')}
            className="touchable"
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: '#fffbeb', border: '1px solid #fcd34d',
              borderRadius: 12, padding: '12px 14px', width: '100%',
              cursor: 'pointer', textAlign: 'left',
            }}
          >
            <AlertCircle size={18} color="#d97706" />
            <span style={{ flex: 1, fontSize: 13, color: '#92400e', fontWeight: 500 }}>
              {pendingOrders} commande{pendingOrders > 1 ? 's' : ''} en attente de traitement
            </span>
            <ArrowRight size={16} color="#d97706" />
          </button>
        )}

        {/* CTA Farmer */}
        {isFarmer && (
          <button
            onClick={() => navigate('/my-products/add')}
            className="touchable"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              background: 'linear-gradient(135deg, #16a34a, #15803d)',
              color: 'white', border: 'none', borderRadius: 14,
              padding: '15px', width: '100%',
              fontSize: 15, fontWeight: 600, cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(22,163,74,0.35)',
            }}
          >
            <Plus size={20} />
            {t('add_product')}
          </button>
        )}

        {/* Produits récents */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <ShoppingBag size={17} color="#16a34a" />
              {isFarmer ? t('my_products') : t('browse_products')}
            </h3>
            <button
              onClick={() => navigate(isFarmer ? '/my-products' : '/products')}
              className="touchable"
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                color: '#16a34a', fontSize: 13, fontWeight: 500,
                background: 'none', border: 'none', cursor: 'pointer',
              }}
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
            <div style={{
              textAlign: 'center', padding: '32px 16px',
              background: 'white', borderRadius: 14,
              color: '#9ca3af', fontSize: 14,
            }}>
              <Package size={40} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
              <p>{t('no_products')}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
              {recentProducts.map(p => (
                <div
                  key={p.id}
                  className="touchable"
                  onClick={() => navigate(isFarmer ? `/my-products/${p.id}/edit` : `/products/${p.id}`)}
                  style={{
                    minWidth: 148, background: 'white',
                    borderRadius: 14, overflow: 'hidden', flexShrink: 0,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                    border: '1px solid #f0fdf4',
                    cursor: 'pointer',
                  }}
                >
                  {p.photo_url ? (
                    <img src={p.photo_url} alt="" style={{ width: '100%', height: 100, objectFit: 'cover' }} loading="lazy" />
                  ) : (
                    <div style={{
                      width: '100%', height: 100,
                      background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 36,
                    }}>
                      🌿
                    </div>
                  )}
                  <div style={{ padding: '8px 10px 10px' }}>
                    <p style={{ fontSize: 10, color: '#6b7280', marginBottom: 2 }}>
                      {CROP_LABELS[p.crop_type]?.[locale] || p.crop_type}
                    </p>
                    <p style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.title}
                    </p>
                    <p style={{ fontSize: 13, color: '#16a34a', fontWeight: 700, marginTop: 4 }}>
                      {formatPrice(p.price_per_unit)}<span style={{ fontWeight: 400, fontSize: 10, color: '#6b7280' }}>/{p.unit}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Prix du marché */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <TrendingUp size={17} color="#16a34a" />
              {t('today_prices')}
            </h3>
            <button
              onClick={() => navigate('/market-prices')}
              className="touchable"
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                color: '#16a34a', fontSize: 13, fontWeight: 500,
                background: 'none', border: 'none', cursor: 'pointer',
              }}
            >
              Tout voir <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ background: 'white', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            {mLoading ? (
              <div style={{ padding: 16 }}>
                {[1,2,3].map(i => (
                  <div key={i} className="pulse" style={{
                    height: 16, background: '#f3f4f6',
                    borderRadius: 8, marginBottom: 12, width: i === 3 ? '60%' : '100%',
                  }} />
                ))}
              </div>
            ) : todayPrices.length === 0 ? (
              <p style={{ padding: '20px 16px', textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>
                {t('no_results')}
              </p>
            ) : (
              todayPrices.map((mp, i) => (
                <div key={mp.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 16px',
                  borderBottom: i < todayPrices.length - 1 ? '1px solid #f9fafb' : 'none',
                }}>
                  <div>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>
                      {CROP_LABELS[mp.crop_type]?.[locale] || mp.crop_type}
                    </span>
                    <span style={{ fontSize: 11, color: '#9ca3af', marginLeft: 6 }}>{mp.market_name}</span>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#16a34a' }}>
                    {formatPrice(mp.price_per_kg)}<span style={{ fontSize: 10, fontWeight: 400, color: '#6b7280' }}>/kg</span>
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