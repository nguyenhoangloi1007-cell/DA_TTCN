import { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Box, 
  ListTree, 
  Tags, 
  ShoppingCart, 
  Ticket, 
  MessageSquare, 
  Users, 
  LogOut, 
  Menu, 
  Bell, 
  Search 
} from 'lucide-react';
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

  // Cập nhật đầy đủ các Menu theo yêu cầu
  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Tổng quan' },
    // Quản lý sản phẩm (bao gồm cả biến thể và flash sale trong trang này)
    { path: '/admin/products', icon: Box, label: 'Quản lý Sản phẩm' },
    { path: '/admin/categories', icon: ListTree, label: 'Quản lý Danh mục' },
    { path: '/admin/brands', icon: Tags, label: 'Quản lý Thương hiệu' },
    { path: '/admin/orders', icon: ShoppingCart, label: 'Quản lý Đơn hàng' },
    { path: '/admin/coupons', icon: Ticket, label: 'Quản lý Khuyến mãi' },
    { path: '/admin/reviews', icon: MessageSquare, label: 'Quản lý Đánh giá' },
    { path: '/admin/users', icon: Users, label: 'Quản lý Người dùng' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      
      {/* SIDEBAR */}
      <aside className={`bg-neutral-900 text-gray-300 w-64 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'ml-0' : '-ml-64'} fixed md:relative z-50 h-full`}>
        <div className="h-16 flex items-center justify-center border-b border-neutral-800">
          <Link to="/" className="text-xl font-black text-white tracking-tighter uppercase">
            Mono<span className="text-red-600">Admin.</span>
          </Link>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-red-600 text-white shadow-md' 
                    : 'hover:bg-neutral-800 hover:text-white'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-sm font-medium text-red-500 hover:bg-neutral-800 hover:text-red-400 transition-all"
          >
            <LogOut size={18} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* TOPBAR (Giữ nguyên) */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-gray-500 hover:text-gray-900">
              <Menu size={24} />
            </button>
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" placeholder="Tìm kiếm..." className="pl-10 pr-4 py-2 bg-gray-100 border-none rounded-full text-sm focus:outline-none focus:ring-1 focus:ring-red-600 w-64" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="text-gray-500 hover:text-gray-900 relative">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 bg-red-600 w-2 h-2 rounded-full"></span>
            </button>
            <div className="flex items-center gap-2 border-l border-gray-200 pl-4">
              <img src={user?.avatar || "https://ui-avatars.com/api/?name=Admin&background=0D8ABC&color=fff"} alt="Admin" className="w-8 h-8 rounded-full object-cover" />
              <span className="text-sm font-bold text-gray-800 hidden md:block">{user?.name || 'Quản trị viên'}</span>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Outlet />
        </main>
      </div>

    </div>
  );
}