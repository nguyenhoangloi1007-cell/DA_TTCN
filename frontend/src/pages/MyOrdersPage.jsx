import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Eye, X, Loader2 } from 'lucide-react';
import { getMyOrders, getMyOrderDetail, cancelMyOrder } from '../api/clientApi';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await getMyOrders();
      setOrders(res.data.data);
    } catch (error) {
      console.error("Lỗi lấy đơn hàng", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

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

  const handleViewDetail = async (id) => {
    try {
      const res = await getMyOrderDetail(id);
      setSelectedOrder(res.data);
    } catch (error) {
      alert(error.message);
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold">Chờ xử lý</span>;
      case 'confirmed': return <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">Đã xác nhận</span>;
      case 'shipping': return <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">Đang giao</span>;
      case 'delivered': return <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">Đã giao</span>;
      case 'cancelled': return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">Đã hủy</span>;
      default: return <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-bold">{status}</span>;
    }
  };

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-gray-400" size={40} /></div>;
  }

  return (
    <div className="w-full lg:w-[70%] mx-auto px-4 md:px-0 py-10 mb-20">
      <h1 className="text-2xl font-extrabold uppercase mb-8 border-b pb-4">Lịch Sử Đơn Hàng</h1>
      
      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-100">
          <Package size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">Bạn chưa có đơn hàng nào</h3>
          <Link to="/shop" className="bg-ink-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-black transition inline-block mt-4">Mua sắm ngay</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-ink-900 transition-colors shadow-sm">
              <div>
                <p className="font-bold text-lg mb-1">#{order.order_code}</p>
                <p className="text-sm text-gray-500">Ngày đặt: {new Date(order.created_at).toLocaleString('vi-VN')}</p>
                <div className="mt-3">{getStatusBadge(order.status)}</div>
              </div>
              
              <div className="text-left md:text-right w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                <p className="font-black text-xl text-red-600 mb-3">{formatPrice(order.total)}</p>
                <div className="flex gap-2 justify-start md:justify-end">
                  <button 
                    onClick={() => handleViewDetail(order.id)} 
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center gap-2 transition-colors"
                  >
                    <Eye size={16} /> Xem chi tiết
                  </button>
                  
                  {/* CHỈ HIỆN NÚT HỦY KHI ĐANG PENDING */}
                  {order.status === 'pending' && (
                    <button 
                      onClick={() => handleCancelOrder(order.id)} 
                      className="px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-bold hover:bg-red-50 transition-colors"
                    >
                      Hủy đơn
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL CHI TIẾT ĐƠN HÀNG */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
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