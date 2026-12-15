import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; // Thêm useLocation
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import axiosClient from '../api/axiosClient';
import { createMomoLink } from '../api/clientApi';
import { Loader2, CheckCircle, Truck, CreditCard, Wallet } from 'lucide-react';

export default function CheckoutPage() {
  const { items, total, fetchCart, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation(); // Lấy state từ trang Cart chuyển sang
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);

  // Lấy mã giảm giá được truyền từ trang giỏ hàng (nếu có)
  const appliedCouponCode = location.state?.couponCode || '';

  const [formData, setFormData] = useState({
    recipient_name: user?.name || '',
    recipient_phone: user?.phone || '',
    recipient_email: user?.email || '',
    shipping_province: '',
    shipping_district: '',
    shipping_ward: '',
    shipping_address_line: '',
    note: '',
    pttt: 'cod' 
  });

  useEffect(() => {
    if (items.length === 0 && !isOrderPlaced) {
        navigate('/cart'); 
    }
  }, [items, navigate, isOrderPlaced]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      // Gắn thêm coupon_code
      const payload = {
        ...formData,
        coupon_code: appliedCouponCode 
      };

      const res = await axiosClient.post('/checkout', payload);
      const orderData = res.data; 
      
      setIsOrderPlaced(true); 
      clearCart(); 

      if (formData.pttt === 'momo') {
          const momoRes = await createMomoLink(orderData.id);
          window.location.href = momoRes.data.payUrl; 
      } 
      else if (formData.pttt === 'bank') {
          navigate(`/checkout/sepay-qr/${orderData.id}`);
      } 
      else {
          setSuccess(true); 
      }

    } catch (error) {
      alert(error.message || 'Có lỗi xảy ra');
      setIsOrderPlaced(false); 
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  // Nếu có mã giảm giá, hiển thị giảm giá ra cho người dùng thấy ở màn hình thanh toán
  const displayTotal = total; 

  if (success) {
    return (
      <div className="text-center py-32">
        <CheckCircle className="mx-auto text-green-500 mb-4" size={64} />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Đặt hàng thành công!</h1>
        <p className="text-gray-600 mb-8">Cảm ơn bạn đã mua sắm. Chúng tôi sẽ sớm liên hệ để giao hàng.</p>
        <button onClick={() => navigate('/')} className="bg-ink-900 text-white px-8 py-3 rounded-lg font-bold hover:bg-black transition">Về trang chủ</button>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-[80%] mx-auto px-4 md:px-0 py-10">
      <h1 className="text-2xl font-extrabold uppercase mb-8 border-b pb-4">Thanh Toán</h1>
      
      <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          {/* Thông tin giao hàng */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold mb-4">Thông tin giao hàng</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Họ và tên *</label>
                <input required type="text" name="recipient_name" value={formData.recipient_name} onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-black outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Số điện thoại *</label>
                <input required type="text" name="recipient_phone" value={formData.recipient_phone} onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-black outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" name="recipient_email" value={formData.recipient_email} onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-black outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tỉnh/Thành phố *</label>
                <input required type="text" name="shipping_province" value={formData.shipping_province} onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-black outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Quận/Huyện *</label>
                <input required type="text" name="shipping_district" value={formData.shipping_district} onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-black outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phường/Xã *</label>
                <input required type="text" name="shipping_ward" value={formData.shipping_ward} onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-black outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Địa chỉ cụ thể *</label>
                <input required type="text" name="shipping_address_line" value={formData.shipping_address_line} onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-black outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Ghi chú đơn hàng</label>
                <textarea name="note" value={formData.note} onChange={handleChange} rows="3" className="w-full border rounded-lg px-4 py-2 focus:ring-1 focus:ring-black outline-none"></textarea>
              </div>
            </div>
          </div>
          
          {/* Phương thức thanh toán */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <h2 className="text-lg font-bold mb-4">Phương thức thanh toán</h2>
             
             <div className="space-y-3">
                <label className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-all ${formData.pttt === 'cod' ? 'border-ink-900 bg-gray-50 ring-1 ring-ink-900' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="pttt" value="cod" checked={formData.pttt === 'cod'} onChange={handleChange} className="w-4 h-4 accent-ink-900" />
                    <Truck className="text-gray-500" size={24} />
                    <div>
                        <span className="font-medium block">Thanh toán khi nhận hàng (COD)</span>
                        <span className="text-xs text-gray-500">Thanh toán bằng tiền mặt khi nhận hàng</span>
                    </div>
                </label>

                <label className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-all ${formData.pttt === 'bank' ? 'border-ink-900 bg-gray-50 ring-1 ring-ink-900' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="pttt" value="bank" checked={formData.pttt === 'bank'} onChange={handleChange} className="w-4 h-4 accent-ink-900" />
                    <CreditCard className="text-gray-500" size={24} />
                    <div>
                        <span className="font-medium block">Chuyển khoản ngân hàng (SePay)</span>
                        <span className="text-xs text-gray-500">Quét mã VietQR qua ứng dụng ngân hàng</span>
                    </div>
                </label>

                
             </div>
          </div>
        </div>

        {/* Tóm tắt đơn */}
        <div className="w-full lg:w-[400px]">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-24">
            <h2 className="text-lg font-bold uppercase border-b pb-4 mb-4">Đơn hàng của bạn</h2>
            
            <div className="space-y-4 mb-4 max-h-[300px] overflow-y-auto pr-2">
              {items.map(item => (
                <div key={item.id} className="flex gap-3 text-sm">
                  <img src={item.image} alt={item.product_name} className="w-12 h-16 object-cover rounded" />
                  <div className="flex-1">
                    <p className="font-bold line-clamp-1">{item.product_name}</p>
                    <p className="text-gray-500">{item.size} / {item.color} x{item.quantity}</p>
                    <p className="font-bold text-red-600 mt-1">{formatPrice(item.final_price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 mb-6 font-black text-xl flex justify-between text-gray-900">
              <span>Tổng cộng:</span>
              <span className="text-red-600">{formatPrice(total)}</span>
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-ink-900 text-white py-3 rounded-lg font-bold flex justify-center items-center gap-2 hover:bg-black transition disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'ĐẶT HÀNG NGAY'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}