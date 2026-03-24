import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useProducts } from '../hooks/useProducts';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPrice } from '../lib/utils';
import { CROP_TYPES, CROP_LABELS, LOCATIONS } from '../lib/constants';

export function ProductsPage() {
  const { t, locale } = useLanguage();
  const { products, loading, fetchProducts } = useProducts();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  useEffect(() => {
    fetchProducts({
      crop_type: cropFilter || undefined,
      location: locationFilter || undefined,
      search: search || undefined,
    });
  }, [cropFilter, locationFilter, search, fetchProducts]);

  return (
    <div className="p-4 space-y-4">
      <div className="relative">
        <Search size={18} className="absolute left-3 top-3.5 text-gray-400" />
        <input
          type="text"
          placeholder={t('search')}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      <div className="flex gap-2">
        <Select
          value={cropFilter}
          onChange={e => setCropFilter(e.target.value)}
          options={[{ value: '', label: t('all_crops') }, ...CROP_TYPES.map(c => ({ value: c, label: CROP_LABELS[c]?.[locale] || c }))]}
          className="flex-1"
        />
        <Select
          value={locationFilter}
          onChange={e => setLocationFilter(e.target.value)}
          options={[{ value: '', label: t('all_locations') }, ...LOCATIONS.map(l => ({ value: l, label: l }))]}
          className="flex-1"
        />
      </div>

      {loading ? <Spinner /> : products.length === 0 ? <EmptyState message={t('no_products')} /> : (
        <div className="grid grid-cols-2 gap-3">
          {products.map(p => (
            <Card key={p.id} onClick={() => navigate(`/products/${p.id}`)}>
              {p.photo_url ? (
                <img src={p.photo_url} alt="" className="w-full h-28 object-cover" loading="lazy" />
              ) : (
                <div className="w-full h-28 bg-green-50 flex items-center justify-center text-green-300 text-3xl">
                  {CROP_LABELS[p.crop_type]?.[locale]?.[0] || '?'}
                </div>
              )}
              <div className="p-2">
                <p className="text-xs text-gray-500">{CROP_LABELS[p.crop_type]?.[locale] || p.crop_type} · {p.location}</p>
                <p className="text-sm font-medium truncate">{p.title}</p>
                <p className="text-sm text-green-700 font-semibold mt-1">{formatPrice(p.price_per_unit)}/{p.unit}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
