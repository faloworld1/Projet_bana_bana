import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Product } from '../types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async (filters?: { crop_type?: string; location?: string; search?: string }) => {
    setLoading(true);
    let query = supabase
      .from('products')
      .select('*, farmer:profiles!farmer_id(*)')
      .eq('is_available', true)
      .order('created_at', { ascending: false });

    if (filters?.crop_type) query = query.eq('crop_type', filters.crop_type);
    if (filters?.location) query = query.eq('location', filters.location);
    if (filters?.search) query = query.ilike('title', `%${filters.search}%`);

    const { data } = await query;
    setProducts((data as Product[]) || []);
    setLoading(false);
  }, []);

  const fetchMyProducts = useCallback(async (farmerId: string) => {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*, farmer:profiles!farmer_id(*)')
      .eq('farmer_id', farmerId)
      .order('created_at', { ascending: false });
    setProducts((data as Product[]) || []);
    setLoading(false);
  }, []);

  const fetchProduct = useCallback(async (id: string): Promise<Product | null> => {
    const { data } = await supabase
      .from('products')
      .select('*, farmer:profiles!farmer_id(*)')
      .eq('id', id)
      .single();
    return (data as Product) || null;
  }, []);

  const createProduct = useCallback(async (product: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'farmer'>) => {
    const { data, error } = await supabase.from('products').insert(product).select().single();
    if (error) return { error: error.message };
    return { data, error: null };
  }, []);

  const updateProduct = useCallback(async (id: string, updates: Partial<Product>) => {
    const { error } = await supabase.from('products').update(updates).eq('id', id);
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  return { products, loading, fetchProducts, fetchMyProducts, fetchProduct, createProduct, updateProduct, deleteProduct };
}
