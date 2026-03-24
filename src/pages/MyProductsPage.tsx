import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useProducts } from '../hooks/useProducts';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPrice } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';

export function MyProductsPage() {
  const { profile } = useAuth();
  const { t, locale } = useLanguage();
  const { products, loading, fetchMyProducts, updateProduct } = useProducts();
  const navigate = useNavigate();

  useEffect(() => {
    if (profile) fetchMyProducts(profile.id);
  }, [profile, fetchMyProducts]);

  const toggleAvailability = async (id: string, current: boolean) => {
    await updateProduct(id, { is_available: !current });
    if (profile) fetchMyProducts(profile.id);
  };

  return (
    <div className="p-4 space-y-4">
      <Button onClick={() => navigate('/my-products/add')} className="w-full">
        <Plus size={18} /> {t('add_product')}
      </Button>

      {loading ? <Spinner /> : products.length === 0 ? <EmptyState message={t('no_products')} /> : (
        <div className="space-y-3">
          {products.map(p => (
            <Card key={p.id}>
              <div className="flex gap-3 p-3">
                {p.photo_url ? (
                  <img src={p.photo_url} alt="" className="w-20 h-20 object-cover rounded" loading="lazy" />
                ) : (
                  <div className="w-20 h-20 bg-green-50 rounded flex items-center justify-center text-green-300 text-xl">
                    {CROP_LABELS[p.crop_type]?.[locale]?.[0] || '?'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500">{CROP_LABELS[p.crop_type]?.[locale] || p.crop_type}</p>
                  <p className="font-medium truncate">{p.title}</p>
                  <p className="text-sm text-green-700 font-semibold">{formatPrice(p.price_per_unit)}/{p.unit}</p>
                  <p className="text-xs text-gray-400">{p.quantity} {p.unit} - {p.location}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => navigate(`/my-products/${p.id}/edit`)} className="p-2 text-gray-500">
                    <Edit size={16} />
                  </button>
                  <button onClick={() => toggleAvailability(p.id, p.is_available)} className="p-2 text-gray-500">
                    {p.is_available ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
