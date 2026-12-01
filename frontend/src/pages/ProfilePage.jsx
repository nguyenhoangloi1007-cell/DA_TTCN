import { useState, useEffect } from 'react';
import { User, Lock, Camera, Loader2, Package, X, Eye } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { 
  getProfile, updateProfileInfo, updateProfilePassword, updateProfileAvatar,
  getMyOrders, getMyOrderDetail, cancelMyOrder 
} from '../api/clientApi';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(false);

  // State cho Form Thông tin & Mật khẩu
  const [infoData, setInfoData] = useState({ name: '', phone: '' });
  const [passData, setPassData] = useState({ current_password: '', new_password: '', new_password_confirmation: '' });

  // State cho Đơn hàng
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null); // Chứa chi tiết đơn hàng để hiển thị Modal

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getProfile();
        setInfoData({ name: res.data.name, phone: res.data.phone || '' });
        updateUser(res.data); 
      } catch (error) {
        console.error("Lỗi lấy profile", error);
      }
    };
    fetchProfile();
  }, [updateUser]);

  // Tải danh sách đơn hàng khi chuyển sang Tab Orders
  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await getMyOrders();
      setOrders(res.data.data);
    } catch (error) {
      console.error("Lỗi lấy đơn hàng", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await updateProfileInfo(infoData);
      updateUser(res.data); 
      alert('Cập nhật thông tin thành công!');
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passData.new_password !== passData.new_password_confirmation) {
      return alert('Mật khẩu xác nhận không khớp!');
    }
    try {
      setLoading(true);
      await updateProfilePassword(passData);
      alert('Đổi mật khẩu thành công!');
      setPassData({ current_password: '', new_password: '', new_password_confirmation: '' });
    } catch (error) {
      alert(error.message || 'Lỗi đổi mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) return alert('Vui lòng chọn ảnh nhỏ hơn 20MB');

    try {
      setLoading(true);
      const res = await updateProfileAvatar(file);
      updateUser({ avatar: res.data.avatar }); 
      alert('Cập nhật ảnh đại diện thành công!');
    } catch (error) {
      alert(error.message || 'Upload ảnh thất bại');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  // Hủy đơn hàng
  const handleCancelOrder = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này không?')) {
      try {
        await cancelMyOrder(id);
        alert('Hủy đơn hàng thành công!');
        fetchOrders(); // Tải lại danh sách
      } catch (error) {
        alert(error.message);
      }
    }
  };

  // Xem chi tiết đơn hàng
  const handleViewDetail = async (id) => {
    try {
      const res = await getMyOrderDetail(id);
      setSelectedOrder(res.data);
    } catch (error) {
      alert(error.message);
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  // Hàm render màu sắc trạng thái
  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold">Chờ xử lý</span>;
      case 'confirmed': return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold">Đã xác nhận</span>;
      case 'shipping': return <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs font-bold">Đang giao</span>;
      case 'delivered': return <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">Đã giao</span>;
      case 'cancelled': return <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">Đã hủy</span>;
      default: return <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-bold">{status}</span>;
    }
  };

  return (
    <div className="w-full lg:w-[70%] mx-auto px-4 md:px-0 py-10 mb-20">
      <h1 className="text-2xl font-extrabold uppercase mb-8 border-b pb-4">Tài Khoản Của Tôi</h1>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* SIDEBAR */}
        <div className="w-full md:w-1/3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 flex flex-col items-center border-b border-gray-100">
              <div className="relative group">
                {loading ? (
                  <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border-4 border-white shadow">
                    <Loader2 className="animate-spin text-gray-400" size={24} />
                  </div>
                ) : (
                  <>
                    <img 
                      src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=0D8ABC&color=fff`} 
                      alt="Avatar" 
                      className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-sm"
                    />
                    <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                      <Camera className="text-white" size={24} />
                      <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                    </label>
                  </>
                )}
              </div>
              <h2 className="mt-4 font-bold text-lg">{user?.name}</h2>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>
            
            <div className="flex flex-col">
              <button onClick={() => setActiveTab('info')} className={`flex items-center gap-3 p-4 text-left transition-colors ${activeTab === 'info' ? 'bg-ink-900 text-white font-bold' : 'hover:bg-gray-50 text-gray-700'}`}>
                <User size={18} /> Thông tin cá nhân
              </button>
              <button onClick={() => setActiveTab('password')} className={`flex items-center gap-3 p-4 text-left transition-colors ${activeTab === 'password' ? 'bg-ink-900 text-white font-bold' : 'hover:bg-gray-50 text-gray-700'}`}>
                <Lock size={18} /> Đổi mật khẩu
              </button>
              <button onClick={() => setActiveTab('orders')} className={`flex items-center gap-3 p-4 text-left transition-colors ${activeTab === 'orders' ? 'bg-ink-900 text-white font-bold' : 'hover:bg-gray-50 text-gray-700'}`}>
                <Package size={18} /> Lịch sử đơn hàng
              </button>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="w-full md:w-2/3">
          <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100 min-h-[400px]">
            
            {/* TAB THÔNG TIN */}
            {activeTab === 'info' && (
              <form onSubmit={handleUpdateInfo} className="space-y-5">
                <h2 className="text-lg font-bold border-b pb-3 mb-5">Cập nhật thông tin</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
                  <input type="text" required value={infoData.name} onChange={e => setInfoData({...infoData, name: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                  <input type="text" value={infoData.phone} onChange={e => setInfoData({...infoData, phone: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email (Không thể thay đổi)</label>
                  <input type="email" disabled value={user?.email || ''} className="w-full border rounded-lg px-4 py-2 bg-gray-50 text-gray-500 cursor-not-allowed" />
                </div>
                <button type="submit" disabled={loading} className="bg-ink-900 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-black transition disabled:opacity-50">
                  Lưu thay đổi
                </button>
              </form>
            )}

            {/* TAB ĐỔI MẬT KHẨU */}
            {activeTab === 'password' && (
              <form onSubmit={handleUpdatePassword} className="space-y-5">
                <h2 className="text-lg font-bold border-b pb-3 mb-5">Đổi mật khẩu</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu hiện tại</label>
                  <input type="password" required value={passData.current_password} onChange={e => setPassData({...passData, current_password: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu mới</label>
                  <input type="password" required minLength="6" value={passData.new_password} onChange={e => setPassData({...passData, new_password: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Xác nhận mật khẩu mới</label>
                  <input type="password" required minLength="6" value={passData.new_password_confirmation} onChange={e => setPassData({...passData, new_password_confirmation: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none" />
                </div>
                <button type="submit" disabled={loading} className="bg-ink-900 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-black transition disabled:opacity-50">
                  Cập nhật mật khẩu
                </button>
              </form>
            )}

            {/* TAB LỊCH SỬ ĐƠN HÀNG */}
            {activeTab === 'orders' && (
              <div>
                <h2 className="text-lg font-bold border-b pb-3 mb-5">Lịch sử đơn hàng</h2>
                {loadingOrders ? (
                  <div className="text-center py-10"><Loader2 className="animate-spin mx-auto text-gray-400" /></div>
                ) : orders.length === 0 ? (
                  <p className="text-center text-gray-500 py-10">Bạn chưa có đơn hàng nào.</p>
                ) : (
                  <div className="space-y-4">
                    {orders.map(order => (
                      <div key={order.id} className="border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-ink-900 transition-colors">
                        <div>
                          <p className="font-bold text-lg">#{order.order_code}</p>
                          <p className="text-sm text-gray-500">Ngày đặt: {new Date(order.created_at).toLocaleDateString('vi-VN')}</p>
                          <div className="mt-2">{getStatusBadge(order.status)}</div>
                        </div>
                        <div className="text-right w-full sm:w-auto">
                          <p className="font-bold text-red-600 mb-2">{formatPrice(order.total)}</p>
                          <div className="flex gap-2 justify-end">
                            <button onClick={() => handleViewDetail(order.id)} className="px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 flex items-center gap-1">
                              <Eye size={14} /> Chi tiết
                            </button>
                            {order.status === 'pending' && (
                              <button onClick={() => handleCancelOrder(order.id)} className="px-3 py-1.5 border border-red-200 text-red-600 rounded-md text-sm font-medium hover:bg-red-50">
                                Hủy đơn
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      {/* MODAL CHI TIẾT ĐƠN HÀNG */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50">
              <h2 className="text-lg font-bold">Chi tiết đơn hàng #{selectedOrder.order_code}</h2>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* Thông tin giao hàng */}
              <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                <h3 className="font-bold text-sm uppercase mb-2 text-blue-800">Thông tin giao hàng</h3>
                <p><span className="text-gray-600">Người nhận:</span> <strong>{selectedOrder.recipient_name}</strong> - {selectedOrder.recipient_phone}</p>
                <p><span className="text-gray-600">Địa chỉ:</span> {selectedOrder.shipping_address_line}, {selectedOrder.shipping_ward}, {selectedOrder.shipping_district}, {selectedOrder.shipping_province}</p>
                {selectedOrder.note && <p><span className="text-gray-600">Ghi chú:</span> {selectedOrder.note}</p>}
              </div>

              {/* Danh sách sản phẩm */}
              <div>
                <h3 className="font-bold text-sm uppercase mb-3 border-b pb-2">Sản phẩm</h3>
                <div className="space-y-3">
                  {selectedOrder.items.map(item => (
                    <div key={item.id} className="flex gap-3 items-center">
                      <img src={item.product_image || 'https://via.placeholder.com/50'} alt={item.product_name} className="w-12 h-16 object-cover rounded border" />
                      <div className="flex-1">
                        <p className="font-bold text-sm">{item.product_name}</p>
                        <p className="text-xs text-gray-500">Phân loại: {item.size_name} / {item.color_name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">{formatPrice(item.price)}</p>
                        <p className="text-xs text-gray-500">x{item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tổng tiền */}
              <div className="border-t pt-4 flex justify-between items-center text-lg">
                <span className="font-bold">Tổng thanh toán:</span>
                <span className="font-black text-red-600">{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>
            
            <div className="p-4 border-t bg-gray-50 flex justify-end">
              <button onClick={() => setSelectedOrder(null)} className="px-6 py-2 bg-ink-900 text-white rounded-lg font-medium hover:bg-black transition">Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}