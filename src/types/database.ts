export type Role = 'farmer' | 'buyer' | 'admin';
export type OrderStatus = 'pending' | 'confirmed' | 'rejected' | 'delivered' | 'cancelled';
export type Unit = 'kg' | 'tonne' | 'sac' | 'panier';
export type Locale = 'fr' | 'wo';

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: Role;
  location: string | null;
  avatar_url: string | null;
  preferred_language: Locale;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  farmer_id: string;
  crop_type: string;
  title: string;
  description: string | null;
  quantity: number;
  unit: Unit;
  price_per_unit: number;
  location: string;
  photo_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
  farmer?: Profile;
}

export interface Order {
  id: string;
  product_id: string;
  buyer_id: string;
  farmer_id: string;
  quantity: number;
  unit: Unit;
  total_price: number;
  status: OrderStatus;
  note: string | null;
  created_at: string;
  updated_at: string;
  product?: Product;
  buyer?: Profile;
  farmer?: Profile;
}

export interface MarketPrice {
  id: string;
  crop_type: string;
  market_name: string;
  price_per_kg: number;
  date: string;
  updated_by: string | null;
  created_at: string;
}
