import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useMarketPrices } from '../hooks/useMarketPrices';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Spinner } from '../components/ui/Spinner';
import { CROP_TYPES, CROP_LABELS, MARKETS } from '../lib/constants';

export function AdminPricesPage() {
  const { profile } = useAuth();
  const { t, locale } = useLanguage();
  const { prices, loading, fetchPrices, upsertPrice } = useMarketPrices();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [form, setForm] = useState({ crop_type: CROP_TYPES[0], market_name: MARKETS[0], price_per_kg: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { fetchPrices(date); }, [date, fetchPrices]);

  const set = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    const { error } = await upsertPrice({
      crop_type: form.crop_type,
      market_name: form.market_name,
      price_per_kg: parseFloat(form.price_per_kg),
      date,
      updated_by: profile.id,
    });
    setSaving(false);
    if (error) setMessage(error);
    else { setMessage(t('saved')); setForm(f => ({ ...f, price_per_kg: '' })); fetchPrices(date); }
  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-lg font-semibold">{t('admin_prices')}</h2>

      <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" />

      <form onSubmit={handleSubmit} className="bg-white rounded-lg p-4 border space-y-3">
        {message && <div className="text-sm text-green-700 bg-green-50 p-2 rounded">{message}</div>}
        <Select label={t('crop_type')} value={form.crop_type} onChange={e => set('crop_type', e.target.value)} options={CROP_TYPES.map(c => ({ value: c, label: CROP_LABELS[c]?.[locale] || c }))} />
        <Select label={t('market')} value={form.market_name} onChange={e => set('market_name', e.target.value)} options={MARKETS.map(m => ({ value: m, label: m }))} />
        <Input label={`${t('price_per_kg')} (FCFA)`} type="number" min="0" step="any" value={form.price_per_kg} onChange={e => set('price_per_kg', e.target.value)} required />
        <Button type="submit" disabled={saving} className="w-full">{saving ? t('loading') : t('add_price')}</Button>
      </form>

      {loading ? <Spinner /> : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-3 py-2">{t('crop_type')}</th>
                <th className="text-left px-3 py-2">{t('market')}</th>
                <th className="text-right px-3 py-2">{t('price_per_kg')}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {prices.map(p => (
                <tr key={p.id}>
                  <td className="px-3 py-2">{CROP_LABELS[p.crop_type]?.[locale] || p.crop_type}</td>
                  <td className="px-3 py-2 text-gray-600">{p.market_name}</td>
                  <td className="px-3 py-2 text-right font-medium">{p.price_per_kg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
