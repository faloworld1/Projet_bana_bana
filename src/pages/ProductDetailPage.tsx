import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, MessageCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useProducts } from '../hooks/useProducts';
import { useOrders } from '../hooks/useOrders';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Spinner } from '../components/ui/Spinner';
import { formatPrice, buildWhatsAppLink } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';
import type { Product } from '../types';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { t, locale } = useLanguage();
  const { fetchProduct } = useProducts();
  const { createOrder } = useOrders();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState('1');
  const [note, setNote] = useState('');
  const [ordering, setOrdering] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchProduct(id).then(p => { setProduct(p); setLoading(false); });
  }, [id, fetchProduct]);

  const handleOrder = async () => {
    if (!product || !profile) return;
    setOrdering(true);
    const quantity = parseFloat(qty);
    const { error } = await createOrder({
      product_id: product.id,
      buyer_id: profile.id,
      farmer_id: product.farmer_id,
      quantity,
      unit: product.unit,
      total_price: quantity * product.price_per_unit,
      note: note || undefined,
    });
    setOrdering(false);
    if (error) setMessage(error);
    else { setMessage(t('order_placed')); setTimeout(() => navigate('/orders'), 1500); }
  };

  if (loading) return <Spinner />;
  if (!product) return <div className="p-4 text-center text-gray-500">{t('no_results')}</div>;

  const isBuyer = profile?.role === 'buyer';

  return (
    <div>
      {product.photo_url ? (
        <img src={product.photo_url} alt="" className="w-full h-56 object-cover" />
      ) : (
        <div className="w-full h-56 bg-green-50 flex items-center justify-center text-green-200 text-6xl font-bold">
          {CROP_LABELS[product.crop_type]?.[locale]?.[0] || '?'}
        </div>
      )}

      <div className="p-4 space-y-4">
        <div>
          <p className="text-xs text-gray-500">{CROP_LABELS[product.crop_type]?.[locale] || product.crop_type}</p>
          <h2 className="text-xl font-bold">{product.title}</h2>
          <p className="text-green-700 text-lg font-semibold mt-1">{formatPrice(product.price_per_unit)} / {product.unit}</p>
          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><MapPin size={14} /> {product.location}</p>
        </div>

        {product.description && <p className="text-sm text-gray-600">{product.description}</p>}

        <div className="text-sm">
          <p><span className="text-gray-500">{t('quantity')}:</span> {product.quantity} {product.unit}</p>
          {product.farmer && <p><span className="text-gray-500">{t('farmer_info')}:</span> {product.farmer.full_name}</p>}
        </div>

        {product.farmer && (
          <div className="space-y-3 rounded-3xl border border-gray-100 p-4 bg-gray-50">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500">{t('seller')}</p>
                <p className="font-semibold">{product.farmer.full_name}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/farmers/${product.farmer_id}`)}
                className="rounded-2xl border border-green-200 px-3 py-2 text-sm font-semibold text-green-700"
              >
                {t('view_seller')}
              </button>
            </div>
            {product.farmer.phone && (
              <a
                href={buildWhatsAppLink(product.farmer.phone, product.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-green-500 text-white px-4 py-3 rounded-lg font-medium w-full"
              >
                <MessageCircle size={18} /> {t('contact_whatsapp')}
              </a>
            )}
          </div>
        )}

        {isBuyer && (
          <div className="space-y-3 border-t pt-4">
            <h3 className="font-medium">{t('place_order')}</h3>
            {message && (
              <div className={`p-3 rounded-lg text-sm ${message === t('order_placed') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {message}
              </div>
            )}
            <Input
              label={`${t('quantity')} (${product.unit})`}
              type="number"
              min="1"
              value={qty}
              onChange={e => setQty(e.target.value)}
            />
            <p className="text-sm text-gray-600">{t('total')}: <span className="font-semibold">{formatPrice(parseFloat(qty || '0') * product.price_per_unit)}</span></p>
            <Input
              label={t('note')}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={t('order_note_placeholder')}
            />
            <Button onClick={handleOrder} disabled={ordering} className="w-full">
              {ordering ? t('loading') : t('place_order')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
