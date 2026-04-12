import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useOrders } from '../hooks/useOrders';
import { formatPrice, formatDate } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';

const STATUS_CONFIG: Record<string, { label: string; bg: string; color: string; emoji: string }> = {
  pending:   { label: 'En attente',  bg: '#fef3c7', color: '#92400e', emoji: '⏳' },
  confirmed: { label: 'Confirmée',   bg: '#dbeafe', color: '#1e40af', emoji: '✅' },
  delivered: { label: 'Livrée',      bg: '#dcfce7', color: '#15803d', emoji: '📦' },
  rejected:  { label: 'Refusée',     bg: '#fee2e2', color: '#991b1b', emoji: '❌' },
  cancelled: { label: 'Annulée',     bg: '#f3f4f6', color: '#6b7280', emoji: '🚫' },
};

export function OrdersPage() {
  const { profile } = useAuth();
  const { locale } = useLanguage();
  const { orders, loading, fetchOrders } = useOrders();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'active' | 'completed'>('active');

  useEffect(() => {
    if (profile) fetchOrders(profile.id, profile.role as 'farmer' | 'buyer');
  }, [profile, fetchOrders]);

  const activeStatuses = ['pending', 'confirmed'];
  const filtered = orders.filter(o =>
    tab === 'active' ? activeStatuses.includes(o.status) : !activeStatuses.includes(o.status)
  );

  const pendingCount = orders.filter(o => o.status === 'pending').length;

  return (
    <div style={{ paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ padding: '16px 16px 0', background: 'white', borderBottom: '1px solid #f3f4f6' }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>Mes commandes</h2>

        {/* Tabs */}
        <div style={{ display: 'flex', background: '#f9fafb', borderRadius: 12, padding: 4 }}>
          {(['active', 'completed'] as const).map(tb => (
            <button
              key={tb}
              type="button"
              onClick={() => setTab(tb)}
              style={{
                flex: 1, padding: '10px', borderRadius: 10, border: 'none',
                cursor: 'pointer', fontSize: 14, fontWeight: 600,
                background: tab === tb ? 'white' : 'transparent',
                color: tab === tb ? '#111827' : '#9ca3af',
                boxShadow: tab === tb ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}
            >
              {tb === 'active' ? 'En cours' : 'Terminées'}
              {tb === 'active' && pendingCount > 0 && (
                <span style={{
                  background: '#16a34a', color: 'white',
                  borderRadius: 20, padding: '1px 7px', fontSize: 11,
                }}>
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '12px 16px' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1,2,3].map(i => (
              <div key={i} className="pulse" style={{ height: 100, background: '#f3f4f6', borderRadius: 14 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: '#9ca3af' }}>
            <ClipboardList size={48} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>
              {tab === 'active' ? 'Aucune commande en cours' : 'Aucune commande terminée'}
            </p>
            <p style={{ fontSize: 13 }}>
              {tab === 'active' ? 'Vos nouvelles commandes apparaîtront ici' : 'Vos commandes passées apparaîtront ici'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(o => {
              const cfg = STATUS_CONFIG[o.status] || STATUS_CONFIG.cancelled;
              const cropKey = o.product?.crop_type || '';
              return (
                <div
                  key={o.id}
                  className="touchable"
                  onClick={() => navigate(`/orders/${o.id}`)}
                  style={{
                    background: 'white', borderRadius: 14,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                    border: '1px solid #f3f4f6', cursor: 'pointer', overflow: 'hidden',
                  }}
                >
                  {/* Status bar top */}
                  <div style={{
                    height: 3,
                    background: o.status === 'pending' ? '#fbbf24'
                      : o.status === 'confirmed' ? '#3b82f6'
                      : o.status === 'delivered' ? '#16a34a'
                      : '#e5e7eb',
                  }} />

                  <div style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ fontSize: 18 }}>
                            {o.product?.photo_url ? '' : '🌿'}
                          </span>
                          <div>
                            <p style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>
                              {CROP_LABELS[cropKey]?.[locale] || cropKey}
                            </p>
                            <p style={{ fontSize: 12, color: '#6b7280' }}>{o.product?.title}</p>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                          <span style={{ fontSize: 13, color: '#6b7280' }}>
                            {o.quantity} {o.unit}
                          </span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: '#16a34a' }}>
                            {formatPrice(o.total_price)}
                          </span>
                        </div>
                        <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
                          {formatDate(o.created_at)}
                        </p>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                        <span style={{
                          background: cfg.bg, color: cfg.color,
                          borderRadius: 20, padding: '3px 10px',
                          fontSize: 11, fontWeight: 600,
                          display: 'flex', alignItems: 'center', gap: 4,
                        }}>
                          {cfg.emoji} {cfg.label}
                        </span>
                        <ChevronRight size={16} color="#9ca3af" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}