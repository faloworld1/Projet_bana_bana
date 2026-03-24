import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MessageCircle, Check, X, Truck, Ban } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useOrders } from '../hooks/useOrders';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { formatPrice, formatDate, getStatusColor, buildWhatsAppLink } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';
import type { Order } from '../types';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { t, locale } = useLanguage();
  const { fetchOrder, updateOrderStatus } = useOrders();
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

  if (loading) return <Spinner />;
  if (!order) return <div className="p-4 text-center text-gray-500">{t('no_results')}</div>;

  const isFarmer = profile?.id === order.farmer_id;
  const isBuyer = profile?.id === order.buyer_id;
  const otherParty = isFarmer ? order.buyer : order.farmer;
  const otherLabel = isFarmer ? t('buyer_info') : t('farmer_info');

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-start">
        <h2 className="text-lg font-semibold">{t('order_detail')}</h2>
        <Badge label={t(`status_${order.status}`)} className={getStatusColor(order.status)} />
      </div>

      <div className="bg-white rounded-lg p-4 border space-y-2">
        <p className="text-sm text-gray-500">{CROP_LABELS[order.product?.crop_type || '']?.[locale] || order.product?.crop_type}</p>
        <p className="font-medium">{order.product?.title}</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><span className="text-gray-500">{t('quantity')}:</span> {order.quantity} {order.unit}</div>
          <div><span className="text-gray-500">{t('total')}:</span> <span className="font-semibold text-green-700">{formatPrice(order.total_price)}</span></div>
        </div>
        {order.note && <p className="text-sm text-gray-600"><span className="text-gray-500">{t('note')}:</span> {order.note}</p>}
        <p className="text-xs text-gray-400">{formatDate(order.created_at)}</p>
      </div>

      <div className="bg-white rounded-lg p-4 border space-y-2">
        <p className="text-sm font-medium text-gray-500">{otherLabel}</p>
        <p className="font-medium">{otherParty?.full_name}</p>
        {otherParty?.location && <p className="text-sm text-gray-500">{otherParty.location}</p>}
        {otherParty?.phone && (
          <a
            href={buildWhatsAppLink(otherParty.phone, order.product?.title || '')}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg text-sm mt-2"
          >
            <MessageCircle size={16} /> {t('contact_whatsapp')}
          </a>
        )}
      </div>

      <div className="space-y-2">
        {isFarmer && order.status === 'pending' && (
          <>
            <Button onClick={() => handleAction('confirmed')} disabled={acting} className="w-full"><Check size={16} /> {t('confirm')}</Button>
            <Button variant="danger" onClick={() => handleAction('rejected')} disabled={acting} className="w-full"><X size={16} /> {t('reject')}</Button>
          </>
        )}
        {isFarmer && order.status === 'confirmed' && (
          <Button onClick={() => handleAction('delivered')} disabled={acting} className="w-full"><Truck size={16} /> {t('mark_delivered')}</Button>
        )}
        {isBuyer && order.status === 'pending' && (
          <Button variant="danger" onClick={() => handleAction('cancelled')} disabled={acting} className="w-full"><Ban size={16} /> {t('cancel')}</Button>
        )}
      </div>
    </div>
  );
}
