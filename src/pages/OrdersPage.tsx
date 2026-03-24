import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useOrders } from '../hooks/useOrders';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPrice, formatDate, getStatusColor } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';

export function OrdersPage() {
  const { profile } = useAuth();
  const { t, locale } = useLanguage();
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

  return (
    <div className="p-4 space-y-4">
      <div className="flex bg-gray-100 rounded-lg p-1">
        {(['active', 'completed'] as const).map(tb => (
          <button
            key={tb}
            onClick={() => setTab(tb)}
            className={`flex-1 py-2 text-sm rounded-md font-medium transition-colors ${tab === tb ? 'bg-white shadow-sm' : 'text-gray-500'}`}
          >
            {t(`${tb}_orders`)}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : filtered.length === 0 ? <EmptyState message={t('no_orders')} /> : (
        <div className="space-y-3">
          {filtered.map(o => (
            <Card key={o.id} onClick={() => navigate(`/orders/${o.id}`)}>
              <div className="p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-sm">
                      {o.product ? CROP_LABELS[o.product.crop_type]?.[locale] || o.product.crop_type : ''}
                    </p>
                    <p className="text-xs text-gray-500">{o.product?.title}</p>
                  </div>
                  <Badge label={t(`status_${o.status}`)} className={getStatusColor(o.status)} />
                </div>
                <div className="flex justify-between items-end mt-2">
                  <p className="text-sm">{o.quantity} {o.unit}</p>
                  <p className="text-sm font-semibold text-green-700">{formatPrice(o.total_price)}</p>
                </div>
                <p className="text-xs text-gray-400 mt-1">{formatDate(o.created_at)}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
