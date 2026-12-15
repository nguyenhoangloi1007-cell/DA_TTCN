import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Ticket, Loader2, X, RefreshCw } from 'lucide-react';
import { adminApi } from '../../api/adminApi';

export default function AdminCouponPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    code: '', type: 'percent', value: '', min_order_value: '', max_discount: '',
    usage_limit: 100, usage_per_user: 1, start_date: '', end_date: '', status: 1
  });

  // Hàm sinh mã ngẫu nhiên 6 ký tự (A-Z, 0-9)
  const generateCouponCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getCoupons();
      setCoupons(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCoupons(); }, []);

  // Mở Modal Thêm
  const handleOpenAdd = () => {
    setEditingCoupon(null);
    setFormData({
      code: generateCouponCode(),
      type: 'percent', value: '', min_order_value: '', max_discount: '',
      usage_limit: 100, usage_per_user: 1, 
      start_date: new Date().toISOString().slice(0, 16), 
      end_date: '', status: 1
    });
    setIsModalOpen(true);
  };

  // Mở Modal Sửa
  const handleOpenEdit = (cp) => {
    setEditingCoupon(cp);
    setFormData({
      code: cp.code,
      type: cp.type,
      value: cp.value,
      min_order_value: cp.min_order_value,
      max_discount: cp.max_discount,
      usage_limit: cp.usage_limit,
      usage_per_user: cp.usage_per_user,
      start_date: cp.start_date.substring(0, 16), 
      end_date: cp.end_date.substring(0, 16),
      status: cp.status ? 1 : 0
    });
    setIsModalOpen(true);
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingCoupon) {
        await adminApi.updateCoupon(editingCoupon.id, formData);
      } else {
        await adminApi.createCoupon(formData);
      }
      setIsModalOpen(false);
      fetchCoupons();
    } catch (error) {
      alert(error.message || 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa mã này?')) {
      try {
        await adminApi.deleteCoupon(id);
        fetchCoupons();
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Mã giảm giá</h1>
        <button onClick={handleOpenAdd} className="bg-ink-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-black transition font-medium shadow-sm">
           Thêm Mã mới
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-4 font-semibold">Mã Code</th>
              <th className="p-4 font-semibold">Loại</th>
              <th className="p-4 font-semibold">Giá trị</th>
              <th className="p-4 font-semibold">Đơn tối thiểu</th>
              <th className="p-4 font-semibold">Lượt dùng</th>
              <th className="p-4 font-semibold">Hạn sử dụng</th>
              <th className="p-4 font-semibold">Trạng thái</th>
              <th className="p-4 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="8" className="p-8 text-center text-gray-500"><Loader2 className="animate-spin inline-block mr-2" /> Đang tải...</td></tr>
            ) : coupons.length === 0 ? (
              <tr><td colSpan="8" className="p-8 text-center text-gray-500">Chưa có mã giảm giá nào.</td></tr>
            ) : (
              coupons.map((cp) => (
                <tr key={cp.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                     <span className=" text-red-600 font-bold px-2 py-1 rounded  flex items-center gap-1 w-max">
                       {cp.code}
                     </span>
                  </td>
                  <td className="p-4 text-sm">{cp.type === 'percent' ? 'Phần trăm (%)' : 'Tiền mặt (đ)'}</td>
                  <td className="p-4  text-black-600">{cp.type === 'percent' ? `${cp.value}%` : formatPrice(cp.value)}</td>
                  <td className="p-4 text-sm text-black-600">{formatPrice(cp.min_order_value)}</td>
                  <td className="p-4 text-sm text-black-600">{cp.used_count} / {cp.usage_limit}</td>
                  <td className="p-4 text-sm text-black-600">
                     {new Date(cp.start_date).toLocaleDateString('vi-VN')} <br/> đến {new Date(cp.end_date).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="p-4">
                    {cp.status ? (
                      <span className="text-black-600  px-2 py-1 rounded text-sm ">Đang chạy</span>
                    ) : (
                      <span className="text-red-500  px-2 py-1 rounded text-sm">Đã dừng</span>
                    )}
                  </td>
                  <td className="p-4 flex justify-end gap-2">
                    <button onClick={() => handleOpenEdit(cp)} className="p-2 text-black-600 hover:bg-grey-50 rounded-lg" title="Sửa">Sửa</button>
                    <button onClick={() => handleDelete(cp.id)} className="p-2 text-black-600 hover:bg-grey-50 rounded-lg" title="Xóa">Xóa</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL THÊM/SỬA */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50">
              <h2 className="text-lg font-bold">{editingCoupon ? 'Sửa mã giảm giá' : 'Thêm mã giảm giá mới'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Mã Code */}
                <div>
                  <label className="block text-sm font-medium mb-1">Mã Code *</label>
                  <div className="flex gap-2">
                    <input 
                      required type="text" value={formData.code} 
                      onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} 
                      placeholder="VD: SALE10" 
                      className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-ink-900 outline-none font-bold uppercase tracking-widest" 
                    />
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, code: generateCouponCode()})}
                      className="px-3 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg text-gray-700 transition"
                      title="Tạo mã khác"
                    >
                      <RefreshCw size={18} />
                    </button>
                  </div>
                </div>

                {/* Loại giảm giá */}
                <div>
                  <label className="block text-sm font-medium mb-1">Loại giảm giá *</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-ink-900 outline-none bg-white">
                    <option value="percent">Giảm theo % (Phần trăm)</option>
                    <option value="fixed">Giảm theo số tiền (VNĐ)</option>
                  </select>
                </div>

                {/* Giá trị giảm (CẬP NHẬT DYNAMIC) */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Giá trị giảm {formData.type === 'percent' ? '(%)' : '(VNĐ)'} *
                  </label>
                  <div className="relative">
                    <input 
                      required 
                      type="number" 
                      min="0" 
                      value={formData.value} 
                      onChange={e => setFormData({...formData, value: e.target.value})} 
                      placeholder={formData.type === 'percent' ? 'VD: 10' : 'VD: 50000'} 
                      className="w-full border rounded-lg px-4 py-2 pr-12 focus:ring-1 focus:ring-ink-900 outline-none" 
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">
                      {formData.type === 'percent' ? '%' : 'đ'}
                    </span>
                  </div>
                </div>

                {/* Đơn hàng tối thiểu */}
                <div>
                  <label className="block text-sm font-medium mb-1">Đơn hàng tối thiểu (VNĐ)</label>
                  <input type="number" min="0" value={formData.min_order_value} onChange={e => setFormData({...formData, min_order_value: e.target.value})} placeholder="0" className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-ink-900 outline-none" />
                </div>

                {/* Giảm tối đa (Vô hiệu hóa nếu chọn giảm theo tiền) */}
                <div>
                  <label className={`block text-sm font-medium mb-1 ${formData.type === 'fixed' ? 'text-gray-400' : ''}`}>
                    Giảm tối đa (VNĐ)
                  </label>
                  <input 
                    type="number" 
                    min="0" 
                    value={formData.type === 'fixed' ? '' : formData.max_discount} 
                    onChange={e => setFormData({...formData, max_discount: e.target.value})} 
                    disabled={formData.type === 'fixed'}
                    placeholder={formData.type === 'fixed' ? 'Không áp dụng' : 'VD: 50000'} 
                    className={`w-full border rounded-lg px-4 py-2 outline-none ${formData.type === 'fixed' ? 'bg-gray-100 cursor-not-allowed text-gray-400' : 'focus:ring-1 focus:ring-ink-900'}`} 
                  />
                </div>

                {/* Tổng lượt sử dụng */}
                <div>
                  <label className="block text-sm font-medium mb-1">Tổng lượt sử dụng *</label>
                  <input required type="number" min="1" value={formData.usage_limit} onChange={e => setFormData({...formData, usage_limit: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-ink-900 outline-none" />
                </div>

                {/* Lượt dùng / 1 Khách */}
                <div>
                  <label className="block text-sm font-medium mb-1">Lượt dùng / 1 Khách *</label>
                  <input required type="number" min="1" value={formData.usage_per_user} onChange={e => setFormData({...formData, usage_per_user: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-ink-900 outline-none" />
                </div>

                {/* Trạng thái */}
                <div>
                  <label className="block text-sm font-medium mb-1">Trạng thái</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: Number(e.target.value)})} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-ink-900 outline-none bg-white">
                    <option value={1}>Kích hoạt</option>
                    <option value={0}>Tạm dừng</option>
                  </select>
                </div>

                {/* Thời gian bắt đầu */}
                <div>
                  <label className="block text-sm font-medium mb-1">Thời gian bắt đầu *</label>
                  <input required type="datetime-local" value={formData.start_date} onChange={e => setFormData({...formData, start_date: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-ink-900 outline-none" />
                </div>

                {/* Thời gian kết thúc */}
                <div>
                  <label className="block text-sm font-medium mb-1">Thời gian kết thúc *</label>
                  <input required type="datetime-local" value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-ink-900 outline-none" />
                </div>
              </div>
              
              <div className="pt-6 mt-6 border-t border-gray-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition">Hủy</button>
                <button type="submit" disabled={submitting} className="px-6 py-2 bg-ink-900 text-white rounded-lg font-bold hover:bg-black transition disabled:opacity-50 flex items-center gap-2">
                  {submitting ? <Loader2 className="animate-spin" size={18} /> : 'Lưu mã giảm giá'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}