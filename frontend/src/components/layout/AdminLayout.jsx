import { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react'; // Chỉ giữ lại icon Menu và Đăng xuất
import { useAuthStore } from '../../store/useAuthStore';

export default function AdminLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Đã xóa thuộc tính icon trong mảng này
  const menuItems = [
    { path: '/admin', label: 'Quản lý Thống kê' },
    { path: '/admin/products', label: 'Quản lý Sản phẩm' },
    { path: '/admin/categories', label: 'Quản lý Danh mục' },
    { path: '/admin/brands', label: 'Quản lý Thương hiệu' },
    { path: '/admin/orders', label: 'Quản lý Đơn hàng' },
    { path: '/admin/coupons', label: 'Quản lý Khuyến mãi' },
    { path: '/admin/reviews', label: 'Quản lý Đánh giá' },
    { path: '/admin/users', label: 'Quản lý Người dùng' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      
      {/* SIDEBAR MÀU TRẮNG */}
      <aside className={`bg-white border-r border-gray-200 text-gray-600 w-64 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'ml-0' : '-ml-64'} fixed md:relative z-50 h-full shadow-sm`}>
        
        {/* Logo HL Bự */}
        <div className="h-28 flex items-center justify-center border-b border-gray-200">
          <Link to="/" className="flex items-center justify-center transition-transform hover:scale-105">
            <img 
              src="/shopHL.jpg" 
              alt="HL Logo" 
              className="h-20 w-auto object-contain"
            />
          </Link>
        </div>
        
        {/* Menu Items (Đã bỏ icon) */}
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                  isActive 
                    ? 'bg-ink-900 text-white shadow-md' 
                    : 'text-gray-600 hover:bg-gray-100 hover:text-ink-900' 
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Nút Đăng xuất */}
        <div className="p-4 border-t border-gray-200">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition-all"
          >
            <LogOut size={18} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* TOPBAR */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-gray-500 hover:text-gray-900">
              <Menu size={24} />
            </button>
            <h2 className="text-lg font-bold text-gray-800 hidden md:block">
              Hệ thống quản trị
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 border-l border-gray-200 pl-4">
              <img 
                src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name || 'Admin'}&background=0D8ABC&color=fff`} 
                alt="Admin" 
                className="w-8 h-8 rounded-full object-cover" 
              />
              <span className="text-sm font-bold text-gray-800 hidden md:block">{user?.name || 'Quản trị viên'}</span>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
          <Outlet />
        </main>
      </div>

    </div>
  );
}