import { useState, useEffect } from 'react';
import { Search, X, Loader2, Edit, Save, CreditCard } from 'lucide-react';
import { adminApi } from '../../api/adminApi';

export default function AdminOrderPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // State cho việc Sửa thông tin giao hàng
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [savingInfo, setSavingInfo] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getOrders({ 
        keyword, 
        status: statusFilter,
        date_from: dateFrom,
        date_to: dateTo
      });
      setOrders(res.data.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách đơn hàng", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, dateFrom, dateTo]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchOrders();
  };

  const handleChangeStatus = async (id, newStatus) => {
    if (window.confirm(`Bạn có chắc muốn chuyển trạng thái đơn hàng sang "${newStatus}"?`)) {
      try {
        await adminApi.updateOrderStatus(id, { status: newStatus });
        fetchOrders(); 
        if (selectedOrder && selectedOrder.id === id) {
           const res = await adminApi.getOrderDetail(id);
           setSelectedOrder(res.data);
        }
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const handleViewDetail = async (id) => {
    try {
      const res = await adminApi.getOrderDetail(id);
      setSelectedOrder(res.data);
      setEditForm({
        recipient_name: res.data.recipient_name,
        recipient_phone: res.data.recipient_phone,
        shipping_province: res.data.shipping_province,
        shipping_district: res.data.shipping_district,
        shipping_ward: res.data.shipping_ward,
        shipping_address_line: res.data.shipping_address_line,
        note: res.data.note || ''
      });
      setIsEditingInfo(false);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleSaveInfo = async () => {
    try {
      setSavingInfo(true);
      await adminApi.updateOrderInfo(selectedOrder.id, editForm);
      alert('Cập nhật thông tin thành công!');
      setIsEditingInfo(false);
      const res = await adminApi.getOrderDetail(selectedOrder.id);
      setSelectedOrder(res.data);
      fetchOrders();
    } catch (error) {
      alert(error.message || 'Lỗi cập nhật thông tin');
    } finally {
      setSavingInfo(false);
    }
  };

  // Hàm xử lý xóa đơn hàng
  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa đơn hàng này? Thao tác này không thể hoàn tác!')) {
      try {
        await adminApi.deleteOrder(id);
        fetchOrders(); // Tải lại danh sách
      } catch (error) {
        alert(error.message || 'Xóa đơn hàng thất bại');
      }
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  const formatDate = (dateString) => new Date(dateString).toLocaleString('vi-VN');

  // Các hàm hiển thị trạng thái đơn hàng
  const statusMap = {
    pending: { label: 'Chờ xử lý', color: 'bg-white-100 text-black-700' },
    confirmed: { label: 'Đã xác nhận', color: 'bg-white-100 text-black-700' },
    shipping: { label: 'Đang giao', color: 'bg-white-100 text-black700' },
    delivered: { label: 'Đã giao', color: 'bg-grey-100 text-green-700' },
    cancelled: { label: 'Đã hủy', color: 'bg-grey-100 text-red-700' },
  };

  // Các hàm hiển thị Phương thức thanh toán
  const paymentMethodMap = {
    cod: 'Thanh toán khi nhận hàng ',
    bank: 'Chuyển khoản ngân hàng',
  };

  // Các hàm hiển thị Trạng thái thanh toán
  const getPaymentStatusBadge = (status) => {
    switch(status) {
      case 'paid': return <span className="text-black-600 font-bold flex items-center gap-1"><div className="w-2 h-2 rounded-full "></div> Đã thanh toán</span>;
      case 'unpaid': return <span className="text-black-500 font-bold flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-black-500"></div> Chưa thanh toán</span>;
      case 'refunded': return <span className="text-gray-500 font-bold flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-black-500"></div> Đã hoàn tiền</span>;
      default: return <span className="text-gray-500">{status}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Đơn hàng</h1>
        
        {/* Bộ lọc & Tìm kiếm */}
        <div className="flex flex-wrap gap-3 w-full xl:w-auto">
          <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2">
            <span className="text-sm text-gray-500">Từ:</span>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="outline-none text-sm" />
            <span className="text-sm text-gray-500">Đến:</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="outline-none text-sm" />
          </div>

          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-ink-900 bg-white cursor-pointer"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Chờ xử lý</option>
            <option value="confirmed">Đã xác nhận</option>
            <option value="shipping">Đang giao</option>
            <option value="delivered">Đã giao</option>
            <option value="cancelled">Đã hủy</option>
          </select>

          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" placeholder="Mã đơn, SĐT, Tên..." 
                value={keyword} onChange={(e) => setKeyword(e.target.value)}
                className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-ink-900 w-full sm:w-64"
              />
            </div>
            <button type="submit" className="bg-ink-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-black transition">Tìm</button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-4 font-semibold">Mã ĐH</th>
              <th className="p-4 font-semibold">Khách hàng</th>
              <th className="p-4 font-semibold">Ngày đặt</th>
              <th className="p-4 font-semibold">Tổng tiền</th>
              <th className="p-4 font-semibold">Thanh toán</th>
              <th className="p-4 font-semibold">Trạng thái đơn</th>
              <th className="p-4 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="7" className="p-8 text-center text-gray-500"><Loader2 className="animate-spin inline-block mr-2" /> Đang tải...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan="7" className="p-8 text-center text-gray-500">Không tìm thấy đơn hàng nào.</td></tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-bold text-gray-900">#{order.order_code}</td>
                  <td className="p-4">
                    <p className="font-medium text-gray-900">{order.recipient_name}</p>
                    <p className="text-sm text-gray-500">{order.recipient_phone}</p>
                  </td>
                  <td className="p-4 text-100 text-black-600">{formatDate(order.created_at)}</td>
                  <td className="p-4  text-black-600">{formatPrice(order.total)}</td>
                  
                  {/* CỘT THANH TOÁN MỚI */}
                  <td className="p-4">
                    <p className="text-sm font-medium text-gray-800 mb-1">{paymentMethodMap[order.payment_method] || order.payment_method}</p>
                    <div className="text-xs">{getPaymentStatusBadge(order.payment_status)}</div>
                  </td>

                  <td className="p-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleChangeStatus(order.id, e.target.value)}
                      disabled={order.status === 'cancelled' || order.status === 'delivered'}
                      className={`px-2 py-1.5 rounded-lg text-xs font-bold outline-none border border-transparent cursor-pointer disabled:cursor-not-allowed ${statusMap[order.status]?.color || 'bg-gray-100'}`}
                    >
                      <option value="pending">Chờ xử lý</option>
                      <option value="confirmed">Đã xác nhận</option>
                      <option value="shipping">Đang giao</option>
                      <option value="delivered">Đã giao</option>
                      <option value="cancelled">Hủy đơn</option>
                    </select>
                  </td>
                  
                  {/* ĐÃ SỬA PHẦN THAO TÁC */}
                  <td className="p-4 flex justify-end gap-2 items-center">
                    <button 
                      onClick={() => handleViewDetail(order.id)} 
                      className="p-2 text-black-600 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium hover:bg-gray-100"
                    >
                       Sửa
                    </button>
                    <button 
                      onClick={() => handleDelete(order.id)} 
                      className="p-2 text-black-600 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium hover:bg-gray-100"
                    >
                       Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL CHI TIẾT ĐƠN HÀNG & SỬA THÔNG TIN (Giữ nguyên) */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50">
              <h2 className="text-lg font-bold">Chi tiết đơn hàng #{selectedOrder.order_code}</h2>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              
              {/* KHỐI THÔNG TIN GIAO HÀNG */}
              <div className=" p-4 rounded-lg border border-blue-100 relative">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-sm uppercase text-black-800">Thông tin giao hàng</h3>
                  {!isEditingInfo && !['delivered', 'cancelled'].includes(selectedOrder.status) && (
                    <button onClick={() => setIsEditingInfo(true)} className="text-300 text-black-800  flex items-center gap-1 hover:underline">
                       Sửa
                    </button>
                  )}
                </div>

                {isEditingInfo ? (
                  <div className="space-y-3 mt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-gray-600">Tên người nhận</label>
                        <input type="text" value={editForm.recipient_name} onChange={e => setEditForm({...editForm, recipient_name: e.target.value})} className="w-full border rounded p-1.5 text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-600">Số điện thoại</label>
                        <input type="text" value={editForm.recipient_phone} onChange={e => setEditForm({...editForm, recipient_phone: e.target.value})} className="w-full border rounded p-1.5 text-sm" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                       <div>
                        <label className="text-xs text-gray-600">Tỉnh/Thành</label>
                        <input type="text" value={editForm.shipping_province} onChange={e => setEditForm({...editForm, shipping_province: e.target.value})} className="w-full border rounded p-1.5 text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-600">Quận/Huyện</label>
                        <input type="text" value={editForm.shipping_district} onChange={e => setEditForm({...editForm, shipping_district: e.target.value})} className="w-full border rounded p-1.5 text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-600">Phường/Xã</label>
                        <input type="text" value={editForm.shipping_ward} onChange={e => setEditForm({...editForm, shipping_ward: e.target.value})} className="w-full border rounded p-1.5 text-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Địa chỉ cụ thể</label>
                      <input type="text" value={editForm.shipping_address_line} onChange={e => setEditForm({...editForm, shipping_address_line: e.target.value})} className="w-full border rounded p-1.5 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Ghi chú</label>
                      <input type="text" value={editForm.note} onChange={e => setEditForm({...editForm, note: e.target.value})} className="w-full border rounded p-1.5 text-sm" />
                    </div>
                    <div className="flex justify-end gap-2 mt-2">
                      <button onClick={() => setIsEditingInfo(false)} className="px-3 py-1.5 border border-gray-300 rounded text-xs bg-white hover:bg-gray-50">Hủy</button>
                      <button onClick={handleSaveInfo} disabled={savingInfo} className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 flex items-center gap-1">
                        {savingInfo ? <Loader2 size={12} className="animate-spin"/> : <Save size={12}/>} Lưu
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p><span className="text-gray-600">Người nhận:</span> <strong>{selectedOrder.recipient_name}</strong> - {selectedOrder.recipient_phone}</p>
                    <p><span className="text-gray-600">Địa chỉ:</span> {selectedOrder.shipping_address_line}, {selectedOrder.shipping_ward}, {selectedOrder.shipping_district}, {selectedOrder.shipping_province}</p>
                    {selectedOrder.note && <p><span className="text-gray-600">Ghi chú:</span> {selectedOrder.note}</p>}
                  </>
                )}
              </div>

              {/* KHỐI THÔNG TIN THANH TOÁN */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="font-bold text-sm uppercase mb-3 text-gray-800 flex items-center gap-2">
                   Thông tin thanh toán
                </h3>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                     <span className="text-gray-600 text-sm block mb-1">Phương thức:</span>
                     <span className="font-bold text-gray-900">{paymentMethodMap[selectedOrder.payment_method] || selectedOrder.payment_method}</span>
                   </div>
                   <div>
                     <span className="text-gray-600 text-sm block mb-1">Trạng thái:</span>
                     <div className="text-base">{getPaymentStatusBadge(selectedOrder.payment_status)}</div>
                   </div>
                </div>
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

              <div className="border-t pt-4 flex justify-between items-center text-lg">
                <span className="font-bold">Tổng thanh toán:</span>
                <span className="font-black text-black-600">{formatPrice(selectedOrder.total)}</span>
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