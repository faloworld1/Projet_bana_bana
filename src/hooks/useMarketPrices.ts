import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { MarketPrice } from '../types';

export function useMarketPrices() {
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPrices = useCallback(async (date?: string) => {
    setLoading(true);
    let query = supabase
      .from('market_prices')
      .select('*')
      .order('date', { ascending: false })
      .order('crop_type');

    if (date) query = query.eq('date', date);

    const { data } = await query;
    setPrices((data as MarketPrice[]) || []);
    setLoading(false);
  }, []);

  const upsertPrice = useCallback(async (price: { crop_type: string; market_name: string; price_per_kg: number; date: string; updated_by: string }) => {
    const { error } = await supabase
      .from('market_prices')
      .upsert(price, { onConflict: 'crop_type,market_name,date' });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  return { prices, loading, fetchPrices, upsertPrice };
}
