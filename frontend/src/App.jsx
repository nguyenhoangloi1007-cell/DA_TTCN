import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';

// --- LAYOUTS ---
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import AdminLayout from './components/layout/AdminLayout';

// --- CLIENT PAGES ---
import LandingPage from './pages/LandingPage';
import ShopPage from './pages/ShopPage'; 
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import CheckoutSepayPage from './pages/CheckoutSepayPage';
import MomoResultPage from './pages/MomoResultPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';

// --- ADMIN PAGES ---
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminCategoryPage from './pages/admin/AdminCategoryPage';
import AdminBrandPage from './pages/admin/AdminBrandPage';
import AdminProductPage from './pages/admin/AdminProductPage';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminOrderPage from './pages/admin/AdminOrderPage';
import AdminUserPage from './pages/admin/AdminUserPage';
import AdminReviewPage from './pages/admin/AdminReviewPage';

import AdminCouponPage from './pages/admin/AdminCouponPage';
import PromoPage from './pages/PromoPage'; // Thêm import



// --- 1. LAYOUT KHÁCH HÀNG (Có Header & Footer) ---
const ClientLayout = () => (
  <div className="min-h-screen flex flex-col bg-background">
    <Header />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

// --- 2. BẢO VỆ ROUTE (PHÂN QUYỀN) ---
const ProtectedRoute = ({ allowedRoles }) => {
  const { user } = useAuthStore();
  
  if (!user) return <Navigate to="/login" replace />;
  
  if (allowedRoles && !allowedRoles.some(role => user.roles?.includes(role))) {
    return <Navigate to="/" replace />;
  }
  
  return <Outlet />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ==========================================
            KHU VỰC KHÁCH HÀNG (CLIENT)
        ========================================== */}
        <Route element={<ClientLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/sepay-qr/:id" element={<CheckoutSepayPage />} />
            <Route path="/khuyen-mai" element={<PromoPage />} />

          </Route>
        </Route>

        {/* ==========================================
            KHU VỰC QUẢN TRỊ (ADMIN)
        ========================================== */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            
            <Route path="categories" element={<AdminCategoryPage />} />
            <Route path="brands" element={<AdminBrandPage />} />
            
            <Route path="products" element={<AdminProductPage />} />
            <Route path="products/create" element={<AdminProductForm />} />
            <Route path="products/edit/:id" element={<AdminProductForm />} />
            
            <Route path="orders" element={<AdminOrderPage />} />
            <Route path="users" element={<AdminUserPage />} />
            
            <Route path="reviews" element={<AdminReviewPage />} /> 

            <Route path="coupons" element={<AdminCouponPage />} />

            

            
            <Route path="coupons" element={<div className="p-10 text-center text-xl font-bold text-gray-500">Quản lý Khuyến mãi (Đang phát triển)</div>} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;