import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Order } from '../types';

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async (userId: string, role: 'farmer' | 'buyer') => {
    setLoading(true);
    const column = role === 'farmer' ? 'farmer_id' : 'buyer_id';
    const { data } = await supabase
      .from('orders')
      .select('*, product:products(*), buyer:profiles!buyer_id(*), farmer:profiles!farmer_id(*)')
      .eq(column, userId)
      .order('created_at', { ascending: false });
    setOrders((data as Order[]) || []);
    setLoading(false);
  }, []);

  const fetchOrder = useCallback(async (id: string): Promise<Order | null> => {
    const { data } = await supabase
      .from('orders')
      .select('*, product:products(*), buyer:profiles!buyer_id(*), farmer:profiles!farmer_id(*)')
      .eq('id', id)
      .single();
    return (data as Order) || null;
  }, []);

  const createOrder = useCallback(async (order: { product_id: string; buyer_id: string; farmer_id: string; quantity: number; unit: string; total_price: number; note?: string }) => {
    const { data, error } = await supabase.from('orders').insert(order).select().single();
    if (error) return { error: error.message };
    return { data, error: null };
  }, []);

  const updateOrderStatus = useCallback(async (id: string, status: string) => {
    const { error } = await supabase.from('orders').update({ status }).eq('id', id);
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  return { orders, loading, fetchOrders, fetchOrder, createOrder, updateOrderStatus };
}
