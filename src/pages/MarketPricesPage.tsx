import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useMarketPrices } from '../hooks/useMarketPrices';
import { formatPrice } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';

const CROP_EMOJIS: Record<string, string> = {
  tomato: '🍅', onion: '🧅', potato: '🥔', rice: '🌾', millet: '🌾',
  corn: '🌽', peanut: '🥜', cassava: '🥔', carrot: '🥕', cabbage: '🥬',
  pepper: '🌶️', eggplant: '🍆', okra: '🌿', watermelon: '🍉', mango: '🥭',
};

export function MarketPricesPage() {
  const { locale } = useLanguage();
  const { prices, loading, fetchPrices } = useMarketPrices();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);

  useEffect(() => { fetchPrices(date); }, [date, fetchPrices]);

  const grouped = prices.reduce<Record<string, typeof prices>>((acc, p) => {
    (acc[p.crop_type] = acc[p.crop_type] || []).push(p);
    return acc;
  }, {});

  const crops = Object.keys(grouped);
  const displayedCrop = selectedCrop || crops[0];
  const cropPrices = displayedCrop ? (grouped[displayedCrop] || []) : [];
  const avgPrice = cropPrices.length > 0
    ? cropPrices.reduce((s, p) => s + p.price_per_kg, 0) / cropPrices.length
    : 0;
  const maxPrice = Math.max(...cropPrices.map(p => p.price_per_kg), 1);
  const minPrice = Math.min(...cropPrices.map(p => p.price_per_kg));

  return (
    <div style={{ paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ padding: '16px', background: 'white', borderBottom: '1px solid #f3f4f6' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Prix du marché</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f9fafb', borderRadius: 10, padding: '6px 10px' }}>
            <Calendar size={14} color="#6b7280" />
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              style={{ border: 'none', background: 'none', fontSize: 13, color: '#374151', outline: 'none' }}
            />
          </div>
        </div>
        <p style={{ fontSize: 12, color: '#9ca3af' }}>
          Comparez les prix dans les marchés sénégalais
        </p>
      </div>

      {loading ? (
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[1,2,3].map(i => (
            <div key={i} className="pulse" style={{ height: 80, background: '#f3f4f6', borderRadius: 14 }} />
          ))}
        </div>
      ) : crops.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 16px', color: '#9ca3af' }}>
          <TrendingUp size={48} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
          <p style={{ fontSize: 15, fontWeight: 500 }}>Aucun prix pour cette date</p>
        </div>
      ) : (
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Sélecteur de culture horizontal */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            {crops.map(crop => (
              <button
                key={crop}
                onClick={() => setSelectedCrop(crop)}
                style={{
                  flexShrink: 0,
                  padding: '8px 14px', borderRadius: 20, cursor: 'pointer',
                  background: displayedCrop === crop ? '#16a34a' : 'white',
                  color: displayedCrop === crop ? 'white' : '#374151',
                  border: `1.5px solid ${displayedCrop === crop ? '#16a34a' : '#e5e7eb'}`,
                  fontSize: 13, fontWeight: 500,
                  display: 'flex', alignItems: 'center', gap: 6,
                  transition: 'all 0.2s',
                }}
              >
                <span>{CROP_EMOJIS[crop] || '🌿'}</span>
                {CROP_LABELS[crop]?.[locale] || crop}
              </button>
            ))}
          </div>

          {/* Card principale du produit sélectionné */}
          {displayedCrop && cropPrices.length > 0 && (
            <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
              {/* En-tête */}
              <div style={{
                background: 'linear-gradient(135deg, #16a34a, #15803d)',
                padding: '16px', color: 'white',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: 28 }}>{CROP_EMOJIS[displayedCrop] || '🌿'}</span>
                    <h3 style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>
                      {CROP_LABELS[displayedCrop]?.[locale] || displayedCrop}
                    </h3>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 11, opacity: 0.8 }}>Prix moyen</p>
                    <p style={{ fontSize: 22, fontWeight: 700 }}>{formatPrice(Math.round(avgPrice))}/kg</p>
                  </div>
                </div>

                {/* Min / Max */}
                <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                  <div style={{ flex: 1, background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: '8px 12px' }}>
                    <p style={{ fontSize: 10, opacity: 0.8 }}>Min</p>
                    <p style={{ fontSize: 14, fontWeight: 600 }}>{formatPrice(minPrice)}</p>
                  </div>
                  <div style={{ flex: 1, background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: '8px 12px' }}>
                    <p style={{ fontSize: 10, opacity: 0.8 }}>Max</p>
                    <p style={{ fontSize: 14, fontWeight: 600 }}>{formatPrice(maxPrice)}</p>
                  </div>
                  <div style={{ flex: 1, background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: '8px 12px' }}>
                    <p style={{ fontSize: 10, opacity: 0.8 }}>Marchés</p>
                    <p style={{ fontSize: 14, fontWeight: 600 }}>{cropPrices.length}</p>
                  </div>
                </div>
              </div>

              {/* Liste des marchés */}
              <div>
                {cropPrices
                  .sort((a, b) => a.price_per_kg - b.price_per_kg)
                  .map((mp, i) => {
                    const pct = ((mp.price_per_kg - avgPrice) / avgPrice) * 100;
                    const barWidth = (mp.price_per_kg / maxPrice) * 100;
                    return (
                      <div key={mp.id} style={{
                        padding: '12px 16px',
                        borderBottom: i < cropPrices.length - 1 ? '1px solid #f9fafb' : 'none',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <div>
                            <p style={{ fontSize: 14, fontWeight: 600 }}>{mp.market_name}</p>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {pct > 5 ? <TrendingUp size={14} color="#dc2626" /> : pct < -5 ? <TrendingDown size={14} color="#16a34a" /> : <Minus size={14} color="#9ca3af" />}
                            <span style={{ fontSize: 15, fontWeight: 700, color: '#16a34a' }}>
                              {formatPrice(mp.price_per_kg)}/kg
                            </span>
                          </div>
                        </div>
                        {/* Barre de progression */}
                        <div style={{ height: 4, background: '#f3f4f6', borderRadius: 4 }}>
                          <div style={{
                            height: '100%', borderRadius: 4,
                            width: `${barWidth}%`,
                            background: pct > 5 ? '#ef4444' : pct < -5 ? '#16a34a' : '#3b82f6',
                            transition: 'width 0.5s',
                          }} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Tous les produits */}
          <h3 style={{ fontSize: 14, fontWeight: 600, color: '#6b7280' }}>Tous les produits</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {crops.map(crop => {
              const cpx = grouped[crop];
              const avg = cpx.reduce((s, p) => s + p.price_per_kg, 0) / cpx.length;
              return (
                <button
                  key={crop}
                  className="touchable"
                  onClick={() => setSelectedCrop(crop)}
                  style={{
                    background: 'white', borderRadius: 14, padding: '12px',
                    border: `2px solid ${displayedCrop === crop ? '#16a34a' : '#f3f4f6'}`,
                    cursor: 'pointer', textAlign: 'left',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  }}
                >
                  <span style={{ fontSize: 24 }}>{CROP_EMOJIS[crop] || '🌿'}</span>
                  <p style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>
                    {CROP_LABELS[crop]?.[locale] || crop}
                  </p>
                  <p style={{ fontSize: 12, color: '#16a34a', fontWeight: 700 }}>
                    ~{formatPrice(Math.round(avg))}/kg
                  </p>
                  <p style={{ fontSize: 10, color: '#9ca3af' }}>{cpx.length} marché{cpx.length > 1 ? 's' : ''}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}