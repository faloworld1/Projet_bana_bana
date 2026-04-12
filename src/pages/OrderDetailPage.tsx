import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageCircle, Check, X, Truck, Ban, ArrowLeft, MapPin, Phone } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useOrders } from '../hooks/useOrders';
import { formatPrice, formatDate, buildWhatsAppLink } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';
import type { Order } from '../types';

const STEPS = ['pending', 'confirmed', 'delivered'];
const STEP_LABELS: Record<string, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  delivered: 'Livrée',
};

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { locale } = useLanguage();
  const { fetchOrder, updateOrderStatus } = useOrders();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchOrder(id).then(o => { setOrder(o); setLoading(false); });
  }, [id, fetchOrder]);

  const handleAction = async (status: string) => {
    if (!order) return;
    setActing(true);
    await updateOrderStatus(order.id, status);
    const updated = await fetchOrder(order.id);
    setOrder(updated);
    setActing(false);
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
      <div className="spinner" style={{ width: 32, height: 32, border: '3px solid #f3f4f6', borderTopColor: '#16a34a', borderRadius: '50%' }} />
    </div>
  );

  if (!order) return (
    <div style={{ textAlign: 'center', padding: 48, color: '#9ca3af' }}>Commande introuvable</div>
  );

  const isFarmer = profile?.id === order.farmer_id;
  const isBuyer = profile?.id === order.buyer_id;
  const otherParty = isFarmer ? order.buyer : order.farmer;
  const otherLabel = isFarmer ? 'Acheteur' : 'Vendeur';

  const isTerminated = ['rejected', 'cancelled'].includes(order.status);
  const currentStep = STEPS.indexOf(order.status);

  return (
    <div style={{ paddingBottom: 100 }}>
      {/* Header */}
      <div style={{
        background: 'white', padding: '12px 16px',
        borderBottom: '1px solid #f3f4f6',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <button onClick={() => navigate('/orders')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <ArrowLeft size={20} color="#374151" />
        </button>
        <h2 style={{ fontSize: 17, fontWeight: 700 }}>Détail commande</h2>
      </div>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Timeline de statut */}
        {!isTerminated ? (
          <div style={{ background: 'white', borderRadius: 14, padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {STEPS.map((step, i) => (
                <div key={step} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                  {i < STEPS.length - 1 && (
                    <div style={{
                      position: 'absolute', left: '50%', top: 16,
                      width: '100%', height: 3,
                      background: i < currentStep ? '#16a34a' : '#f3f4f6',
                      zIndex: 0,
                    }} />
                  )}
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: i <= currentStep ? '#16a34a' : '#f3f4f6',
                    border: `3px solid ${i <= currentStep ? '#16a34a' : '#e5e7eb'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1, position: 'relative',
                    color: i <= currentStep ? 'white' : '#9ca3af',
                    fontSize: 14,
                  }}>
                    {i < currentStep ? '✓' : i === currentStep ? '●' : '○'}
                  </div>
                  <p style={{ fontSize: 10, marginTop: 6, color: i <= currentStep ? '#16a34a' : '#9ca3af', fontWeight: i === currentStep ? 600 : 400, textAlign: 'center' }}>
                    {STEP_LABELS[step]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{
            background: order.status === 'rejected' ? '#fef2f2' : '#f9fafb',
            borderRadius: 14, padding: '14px 16px',
            display: 'flex', alignItems: 'center', gap: 10,
            border: `1px solid ${order.status === 'rejected' ? '#fecaca' : '#e5e7eb'}`,
          }}>
            <span style={{ fontSize: 24 }}>{order.status === 'rejected' ? '❌' : '🚫'}</span>
            <div>
              <p style={{ fontWeight: 600, fontSize: 14, color: order.status === 'rejected' ? '#dc2626' : '#6b7280' }}>
                Commande {order.status === 'rejected' ? 'refusée' : 'annulée'}
              </p>
              <p style={{ fontSize: 12, color: '#9ca3af' }}>Cette commande ne peut plus être modifiée</p>
            </div>
          </div>
        )}

        {/* Détails produit */}
        <div style={{ background: 'white', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #f9fafb' }}>
            <p style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>Produit commandé</p>
            <p style={{ fontSize: 16, fontWeight: 700 }}>
              {CROP_LABELS[order.product?.crop_type || '']?.[locale] || order.product?.crop_type}
            </p>
            <p style={{ fontSize: 13, color: '#6b7280' }}>{order.product?.title}</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
            <div style={{ padding: '12px 16px', borderRight: '1px solid #f9fafb' }}>
              <p style={{ fontSize: 11, color: '#9ca3af' }}>Quantité</p>
              <p style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{order.quantity} {order.unit}</p>
            </div>
            <div style={{ padding: '12px 16px' }}>
              <p style={{ fontSize: 11, color: '#9ca3af' }}>Total</p>
              <p style={{ fontSize: 15, fontWeight: 700, color: '#16a34a', marginTop: 2 }}>{formatPrice(order.total_price)}</p>
            </div>
          </div>
          {order.note && (
            <div style={{ padding: '12px 16px', borderTop: '1px solid #f9fafb', background: '#fffbeb' }}>
              <p style={{ fontSize: 11, color: '#9ca3af' }}>Note</p>
              <p style={{ fontSize: 13, color: '#374151', marginTop: 2 }}>💬 {order.note}</p>
            </div>
          )}
          <div style={{ padding: '10px 16px', borderTop: '1px solid #f9fafb' }}>
            <p style={{ fontSize: 11, color: '#9ca3af' }}>Passée le {formatDate(order.created_at)}</p>
          </div>
        </div>

        {/* Contact autre partie */}
        {otherParty && (
          <div style={{ background: 'white', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            <div style={{ padding: '10px 16px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {otherLabel}
              </p>
            </div>
            <div style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: '50%',
                  background: '#f0fdf4',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, fontWeight: 700, color: '#16a34a',
                }}>
                  {otherParty.full_name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 15, fontWeight: 600 }}>{otherParty.full_name}</p>
                  {otherParty.location && (
                    <p style={{ fontSize: 12, color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 3, marginTop: 2 }}>
                      <MapPin size={11} /> {otherParty.location}
                    </p>
                  )}
                </div>
              </div>
              {otherParty.phone && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <a
                    href={`tel:${otherParty.phone}`}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      background: '#f9fafb', border: '1.5px solid #e5e7eb',
                      borderRadius: 12, padding: '11px', color: '#374151',
                      fontSize: 14, fontWeight: 500, textDecoration: 'none',
                    }}
                  >
                    <Phone size={16} /> Appeler
                  </a>
                  <a
                    href={buildWhatsAppLink(otherParty.phone, order.product?.title || '')}
                    target="_blank" rel="noopener noreferrer"
                    style={{
                      flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      background: '#25d366', color: 'white',
                      borderRadius: 12, padding: '11px',
                      fontSize: 14, fontWeight: 600, textDecoration: 'none',
                    }}
                  >
                    <MessageCircle size={16} /> WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {isFarmer && order.status === 'pending' && (
            <>
              <button
                onClick={() => handleAction('confirmed')} disabled={acting}
                style={{
                  padding: '15px', borderRadius: 14, border: 'none',
                  background: '#16a34a', color: 'white',
                  fontSize: 15, fontWeight: 600, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
                }}
              >
                <Check size={18} /> Confirmer la commande
              </button>
              <button
                onClick={() => handleAction('rejected')} disabled={acting}
                style={{
                  padding: '15px', borderRadius: 14,
                  border: '1.5px solid #fecaca', background: '#fef2f2',
                  color: '#dc2626', fontSize: 15, fontWeight: 600, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
              >
                <X size={18} /> Refuser
              </button>
            </>
          )}
          {isFarmer && order.status === 'confirmed' && (
            <button
              onClick={() => handleAction('delivered')} disabled={acting}
              style={{
                padding: '15px', borderRadius: 14, border: 'none',
                background: '#2563eb', color: 'white',
                fontSize: 15, fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
              }}
            >
              <Truck size={18} /> Marquer comme livrée
            </button>
          )}
          {isBuyer && order.status === 'pending' && (
            <button
              onClick={() => handleAction('cancelled')} disabled={acting}
              style={{
                padding: '14px', borderRadius: 14,
                border: '1.5px solid #e5e7eb', background: '#f9fafb',
                color: '#6b7280', fontSize: 15, fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              <Ban size={16} /> Annuler la commande
            </button>
          )}
        </div>
      </div>
    </div>
  );
}