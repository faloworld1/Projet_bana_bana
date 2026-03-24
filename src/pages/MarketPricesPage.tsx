import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useMarketPrices } from '../hooks/useMarketPrices';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPrice } from '../lib/utils';
import { CROP_LABELS } from '../lib/constants';

export function MarketPricesPage() {
  const { t, locale } = useLanguage();
  const { prices, loading, fetchPrices } = useMarketPrices();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => { fetchPrices(date); }, [date, fetchPrices]);

  const grouped = prices.reduce<Record<string, typeof prices>>((acc, p) => {
    (acc[p.crop_type] = acc[p.crop_type] || []).push(p);
    return acc;
  }, {});

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t('market_prices')}</h2>
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm"
        />
      </div>

      {loading ? <Spinner /> : Object.keys(grouped).length === 0 ? <EmptyState message={t('no_results')} /> : (
        <div className="space-y-3">
          {Object.entries(grouped).map(([crop, cropPrices]) => (
            <Card key={crop}>
              <div className="p-3">
                <h3 className="font-medium text-sm mb-2">{CROP_LABELS[crop]?.[locale] || crop}</h3>
                <div className="space-y-1">
                  {cropPrices.map(mp => (
                    <div key={mp.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{mp.market_name}</span>
                      <span className="font-medium text-green-700">{formatPrice(mp.price_per_kg)}/kg</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
