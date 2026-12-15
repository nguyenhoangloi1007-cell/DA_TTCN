import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, User } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useCartStore } from '../../store/useCartStore';
import { useEffect } from 'react';


export default function Header() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
    const { totalItems, fetchCart } = useCartStore(); // Lấy dữ liệu từ store
useEffect(() => {
    if (user) fetchCart();
  }, [user, fetchCart]);

  // Xử lý sự kiện tìm kiếm
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?keyword=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery(''); // Xóa thanh tìm kiếm sau khi tìm
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-ink-200">
      <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
        
       <Link to="/" className="shrink-0 flex items-center">
  <img 
    src="/shopHL.jpg" 
    alt="Shop" 
    className="h-14 w-auto object-contain transition-transform hover:scale-105"
  />
</Link>

        {/* Menu chính (Căn giữa - Phong cách Old Sailor) */}
        <nav className="hidden lg:flex gap-8 text-[13px] font-bold text-ink-900 uppercase tracking-widest">
          <Link to="/" className="hover:text-red-700 transition-colors">Trang chủ</Link>
          <Link to="/shop?new=true" className="hover:text-red-700 transition-colors">Danh mục</Link>
          <Link to="/thuong-hieu" className="hover:text-red-700 transition-colors">Thương hiệu</Link>
          {/* Đã đổi Collection thành Liên hệ */}
          <Link to="/lien-he" className="hover:text-red-700 transition-colors">Liên hệ</Link>
          <Link to="/gioi-thieu" className="hover:text-red-700 transition-colors">Giới thiệu</Link>
<Link to="/khuyen-mai" className="hover:text-red-700 transition-colors text-red-700">
  Khuyến mãi
</Link>        </nav>

        {/* Khu vực Tìm kiếm & Icons */}
        <div className="flex items-center gap-5 text-ink-900">
          
          {/* Thanh Tìm Kiếm */}
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-40 xl:w-56 bg-gray-100 text-sm px-4 py-2 pr-10 rounded-full focus:outline-none focus:ring-1 focus:ring-ink-900 transition-all font-medium placeholder-ink-600"
            />
            <button 
              type="submit" 
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-600 hover:text-ink-900 transition-colors"
            >
              <Search size={16} />
            </button>
          </form>

          {/* User Dropdown */}
          <div className="relative group">
            <button className="hover:text-red-700 transition-colors flex items-center gap-2 py-2">
              <User size={22} strokeWidth={1.5} />
            </button>
            
            <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-ink-200 rounded-lg shadow-hover opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
              <div className="p-2 flex flex-col">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-ink-200 mb-2">
                      <p className="text-[11px] text-ink-600 uppercase tracking-wider font-semibold">Xin chào,</p>
                      <p className="font-bold truncate text-sm">{user.name}</p>
                    </div>
                    <Link to="/profile" className="px-4 py-2 hover:bg-background rounded-md text-sm font-medium">Tài khoản</Link>
                    {user.roles?.includes('admin') && (
                      <Link to="/admin" className="px-4 py-2 hover:bg-background rounded-md text-sm font-medium text-blue-600">Quản trị</Link>
                    )}
                    <button onClick={() => { logout(); navigate('/'); }} className="px-4 py-2 text-left hover:bg-background rounded-md text-sm font-medium text-red-600">Đăng xuất</button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="px-4 py-2 hover:bg-background rounded-md text-sm font-medium">Đăng nhập</Link>
                    <Link to="/register" className="px-4 py-2 hover:bg-background rounded-md text-sm font-medium mt-1 bg-ink-900 text-white text-center">Đăng ký</Link>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Giỏ hàng (Có chấm đỏ báo hiệu) */}
         <Link to="/cart" className="relative hover:text-red-700 transition-colors">
    <ShoppingBag size={22} strokeWidth={1.5} />
    {totalItems > 0 && (
      <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
        {totalItems}
      </span>
    )}
  </Link>
        </div>
      </div>
    </header>
  );
}