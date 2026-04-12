import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Package } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useProducts } from '../hooks/useProducts';
import { formatPrice } from '../lib/utils';
import { CROP_TYPES, CROP_LABELS, LOCATIONS } from '../lib/constants';

const CROP_EMOJIS: Record<string, string> = {
  tomato: '🍅', onion: '🧅', potato: '🥔', rice: '🌾', millet: '🌾',
  corn: '🌽', peanut: '🥜', cassava: '🥔', carrot: '🥕', cabbage: '🥬',
  pepper: '🌶️', eggplant: '🍆', okra: '🌿', watermelon: '🍉', mango: '🥭',
};

export function ProductsPage() {
  const { t, locale } = useLanguage();
  const { products, loading, fetchProducts } = useProducts();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchProducts({
      crop_type: cropFilter || undefined,
      location: locationFilter || undefined,
      search: search || undefined,
    });
  }, [cropFilter, locationFilter, search, fetchProducts]);

  const activeFilters = [cropFilter, locationFilter].filter(Boolean).length;

  return (
    <div style={{ paddingBottom: 80 }}>
      {/* Barre de recherche fixe */}
      <div style={{ padding: '12px 16px', background: 'white', borderBottom: '1px solid #f3f4f6', position: 'sticky', top: 56, zIndex: 50 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder={t('search')}
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '10px 10px 10px 36px',
                border: '1.5px solid #e5e7eb', borderRadius: 12,
                fontSize: 14, background: '#f9fafb',
              }}
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            style={{
              padding: '10px 14px', borderRadius: 12, cursor: 'pointer',
              background: activeFilters > 0 ? '#16a34a' : '#f9fafb',
              border: `1.5px solid ${activeFilters > 0 ? '#16a34a' : '#e5e7eb'}`,
              color: activeFilters > 0 ? 'white' : '#374151',
              display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500,
              position: 'relative',
            }}
          >
            <SlidersHorizontal size={16} />
            {activeFilters > 0 && (
              <span style={{
                position: 'absolute', top: -6, right: -6,
                background: '#fbbf24', color: '#92400e',
                width: 18, height: 18, borderRadius: '50%',
                fontSize: 10, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {activeFilters}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
            <select
              value={cropFilter}
              onChange={e => setCropFilter(e.target.value)}
              style={{
                flex: 1, padding: '9px 10px', borderRadius: 10,
                border: '1.5px solid #e5e7eb', fontSize: 13,
                background: 'white', color: '#374151',
              }}
            >
              <option value="">{t('all_crops')}</option>
              {CROP_TYPES.map(c => (
                <option key={c} value={c}>{CROP_EMOJIS[c]} {CROP_LABELS[c]?.[locale] || c}</option>
              ))}
            </select>
            <select
              value={locationFilter}
              onChange={e => setLocationFilter(e.target.value)}
              style={{
                flex: 1, padding: '9px 10px', borderRadius: 10,
                border: '1.5px solid #e5e7eb', fontSize: 13,
                background: 'white', color: '#374151',
              }}
            >
              <option value="">{t('all_locations')}</option>
              {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        )}
      </div>

      <div style={{ padding: '12px 16px' }}>
        {/* Filtres actifs pills */}
        {(cropFilter || locationFilter) && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
            {cropFilter && (
              <button onClick={() => setCropFilter('')} style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: '#dcfce7', color: '#15803d',
                border: 'none', borderRadius: 20, padding: '4px 10px',
                fontSize: 12, fontWeight: 500, cursor: 'pointer',
              }}>
                {CROP_EMOJIS[cropFilter]} {CROP_LABELS[cropFilter]?.[locale]} <X size={12} />
              </button>
            )}
            {locationFilter && (
              <button onClick={() => setLocationFilter('')} style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: '#dbeafe', color: '#1e40af',
                border: 'none', borderRadius: 20, padding: '4px 10px',
                fontSize: 12, fontWeight: 500, cursor: 'pointer',
              }}>
                📍 {locationFilter} <X size={12} />
              </button>
            )}
          </div>
        )}

        {/* Résultats */}
        <p style={{ fontSize: 12, color: '#9ca3af', marginBottom: 10 }}>
          {products.length} produit{products.length !== 1 ? 's' : ''} trouvé{products.length !== 1 ? 's' : ''}
        </p>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[1,2,3,4].map(i => (
              <div key={i} className="pulse" style={{ height: 200, background: '#f3f4f6', borderRadius: 14 }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: '#9ca3af' }}>
            <Package size={48} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{t('no_products')}</p>
            <p style={{ fontSize: 13 }}>Essayez d'autres filtres</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {products.map(p => (
              <div
                key={p.id}
                className="touchable"
                onClick={() => navigate(`/products/${p.id}`)}
                style={{
                  background: 'white', borderRadius: 14, overflow: 'hidden',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  border: '1px solid #f0fdf4', cursor: 'pointer',
                }}
              >
                {p.photo_url ? (
                  <img src={p.photo_url} alt="" style={{ width: '100%', height: 110, objectFit: 'cover' }} loading="lazy" />
                ) : (
                  <div style={{
                    width: '100%', height: 110,
                    background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 44,
                  }}>
                    {CROP_EMOJIS[p.crop_type] || '🌿'}
                  </div>
                )}
                <div style={{ padding: '8px 10px 12px' }}>
                  <p style={{ fontSize: 10, color: '#6b7280', marginBottom: 2 }}>
                    {CROP_LABELS[p.crop_type]?.[locale] || p.crop_type} · {p.location}
                  </p>
                  <p style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 6 }}>
                    {p.title}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#16a34a' }}>
                      {formatPrice(p.price_per_unit)}
                    </span>
                    <span style={{ fontSize: 10, color: '#9ca3af' }}>/{p.unit}</span>
                  </div>
                  <p style={{ fontSize: 10, color: '#9ca3af', marginTop: 4 }}>
                    Stock: {p.quantity} {p.unit}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}