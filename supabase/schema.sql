-- ========================================
-- PROFILES
-- ========================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('farmer', 'buyer', 'admin')),
  location TEXT,
  avatar_url TEXT,
  preferred_language TEXT DEFAULT 'fr' CHECK (preferred_language IN ('fr', 'wo')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- PRODUCTS
-- ========================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  crop_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  quantity NUMERIC NOT NULL,
  unit TEXT NOT NULL DEFAULT 'kg',
  price_per_unit NUMERIC NOT NULL,
  location TEXT NOT NULL,
  photo_url TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_crop ON products(crop_type);
CREATE INDEX idx_products_location ON products(location);
CREATE INDEX idx_products_farmer ON products(farmer_id);
CREATE INDEX idx_products_available ON products(is_available) WHERE is_available = TRUE;

-- ========================================
-- ORDERS
-- ========================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  farmer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quantity NUMERIC NOT NULL,
  unit TEXT NOT NULL,
  total_price NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'rejected', 'delivered', 'cancelled')),
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_buyer ON orders(buyer_id);
CREATE INDEX idx_orders_farmer ON orders(farmer_id);
CREATE INDEX idx_orders_status ON orders(status);

-- ========================================
-- MARKET PRICES
-- ========================================
CREATE TABLE market_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_type TEXT NOT NULL,
  market_name TEXT NOT NULL,
  price_per_kg NUMERIC NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  updated_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(crop_type, market_name, date)
);

CREATE INDEX idx_market_prices_date ON market_prices(date);
CREATE INDEX idx_market_prices_crop ON market_prices(crop_type);

-- ========================================
-- UPDATED_AT TRIGGER
-- ========================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_profiles_updated BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_products_updated BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_orders_updated BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ========================================
-- ROW LEVEL SECURITY
-- ========================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_all" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products_select_available" ON products FOR SELECT TO authenticated USING (true);
CREATE POLICY "products_insert_farmer" ON products FOR INSERT TO authenticated WITH CHECK (farmer_id = auth.uid() AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'farmer'));
CREATE POLICY "products_update_own" ON products FOR UPDATE TO authenticated USING (farmer_id = auth.uid()) WITH CHECK (farmer_id = auth.uid());
CREATE POLICY "products_delete_own" ON products FOR DELETE TO authenticated USING (farmer_id = auth.uid());

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders_select_own" ON orders FOR SELECT TO authenticated USING (buyer_id = auth.uid() OR farmer_id = auth.uid());
CREATE POLICY "orders_insert_buyer" ON orders FOR INSERT TO authenticated WITH CHECK (buyer_id = auth.uid() AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'buyer'));
CREATE POLICY "orders_update_involved" ON orders FOR UPDATE TO authenticated USING (buyer_id = auth.uid() OR farmer_id = auth.uid()) WITH CHECK (buyer_id = auth.uid() OR farmer_id = auth.uid());

ALTER TABLE market_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "market_prices_select_all" ON market_prices FOR SELECT TO authenticated USING (true);
CREATE POLICY "market_prices_insert_admin" ON market_prices FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "market_prices_update_admin" ON market_prices FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
