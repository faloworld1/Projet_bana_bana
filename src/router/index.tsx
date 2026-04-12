import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AppShell } from '../components/layout/AppShell';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { HomePage } from '../pages/HomePage';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { MyProductsPage } from '../pages/MyProductsPage';
import { AddProductPage } from '../pages/AddProductPage';
import { EditProductPage } from '../pages/EditProductPage';
import { OrdersPage } from '../pages/OrdersPage';
import { OrderDetailPage } from '../pages/OrderDetailPage';
import { MarketPricesPage } from '../pages/MarketPricesPage';
import { AdminPricesPage } from '../pages/AdminPricesPage';
import { ProfilePage } from '../pages/ProfilePage';
import { SellerProfilePage } from '../pages/SellerProfilePage';
import { Spinner } from '../components/ui/Spinner';
import type { ReactNode } from 'react';

function AuthGuard({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<AuthGuard><AppShell /></AuthGuard>}>
          <Route index element={<HomePage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:id" element={<ProductDetailPage />} />
          <Route path="my-products" element={<MyProductsPage />} />
          <Route path="my-products/add" element={<AddProductPage />} />
          <Route path="my-products/:id/edit" element={<EditProductPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="market-prices" element={<MarketPricesPage />} />
          <Route path="admin/prices" element={<AdminPricesPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="farmers/:id" element={<SellerProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
