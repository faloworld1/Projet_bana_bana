import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, MessageCircle, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { formatPrice, buildWhatsAppLink } from '../lib/utils';
import { Spinner } from '../components/ui/Spinner';
import { CROP_LABELS } from '../lib/constants';
import type { Product, Profile } from '../types';

export function SellerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { t, locale } = useLanguage();
  const navigate = useNavigate();
  const [seller, setSeller] = useState<Profile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const loadSeller = async () => {
      setLoading(true);
      const { data: sellerData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();

      const { data: sellerProducts } = await supabase
        .from('products')
        .select('*, farmer:profiles!farmer_id(*)')
        .eq('farmer_id', id)
        .eq('is_available', true)
        .order('created_at', { ascending: false });

      setSeller(sellerData as Profile | null);
      setProducts((sellerProducts as Product[]) || []);
      setLoading(false);
    };

    loadSeller();
  }, [id]);

  if (loading) return <Spinner />;
  if (!seller) return <div className="p-4 text-center text-gray-500">{t('no_results')}</div>;

  return (
    <div className="p-4 space-y-4">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-green-700 font-medium"
      >
        <ArrowLeft size={18} /> {t('back')}
      </button>

      <div className="bg-white rounded-3xl shadow-sm p-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-green-50 flex items-center justify-center text-3xl text-green-600">
            {seller.full_name.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold">{seller.full_name}</h1>
            <p className="text-sm text-gray-500">🌱 {t('farmer')}</p>
            {seller.location && (
              <p className="text-sm text-gray-500 flex items-center gap-2"><MapPin size={14} /> {seller.location}</p>
            )}
          </div>
        </div>

        {seller.phone && (
          <a
            href={buildWhatsAppLink(seller.phone, seller.full_name)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-2xl bg-green-600 px-4 py-3 text-sm font-semibold text-white"
          >
            <MessageCircle size={16} /> {t('contact_whatsapp')}
          </a>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-500">{t('products_by')}</p>
            <h2 className="text-lg font-semibold">{seller.full_name}</h2>
          </div>
          <span className="text-sm text-green-700 font-semibold">{products.length} {t('products')}</span>
        </div>

        {products.length === 0 ? (
          <div className="text-center text-sm text-gray-500 py-10">{t('no_products')}</div>
        ) : (
          <div className="grid gap-4">
            {products.map(product => (
              <button
                key={product.id}
                type="button"
                onClick={() => navigate(`/products/${product.id}`)}
                className="text-left bg-gray-50 rounded-3xl p-4 w-full text-left"
              >
                <div className="flex items-start gap-4">
                  {product.photo_url ? (
                    <img src={product.photo_url} alt="" className="w-24 h-24 rounded-3xl object-cover" />
                  ) : (
                    <div className="w-24 h-24 rounded-3xl bg-green-100 flex items-center justify-center text-3xl text-green-600">
                      {CROP_LABELS[product.crop_type]?.[locale]?.[0] || '🌿'}
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">{CROP_LABELS[product.crop_type]?.[locale] || product.crop_type}</p>
                    <h3 className="font-semibold text-sm line-clamp-2">{product.title}</h3>
                    <p className="text-sm text-green-700 font-semibold mt-2">{formatPrice(product.price_per_unit)} / {product.unit}</p>
                    <p className="text-xs text-gray-500 mt-1">{product.quantity} {product.unit}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
