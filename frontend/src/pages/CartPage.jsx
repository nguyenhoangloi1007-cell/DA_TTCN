import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ArrowRight, Loader2, Tag } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import axiosClient from '../api/axiosClient';

export default function CartPage() {
  const { items, total, loading, fetchCart, updateQuantity, removeItem } = useCartStore();
  const navigate = useNavigate();
  
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      setApplying(true);
      setCouponError('');
      const res = await axiosClient.post('/coupons/apply', { code: couponCode });
      setAppliedCoupon(res.data);
      alert(`Áp dụng mã ${res.data.code} thành công! Giảm ${formatPrice(res.data.discount)}`);
    } catch (error) {
      setCouponError(error.message || 'Mã không hợp lệ');
      setAppliedCoupon(null);
    } finally {
      setApplying(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const finalTotal = total - discountAmount;

  if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin mx-auto" /></div>;

  if (items.length === 0) {
    return (
      <div className="text-center py-20 max-w-lg mx-auto">
        <h2 className="text-2xl font-bold mb-4">Giỏ hàng của bạn đang trống</h2>
        <Link to="/" className="bg-ink-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-black transition">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-[70%] mx-auto px-4 md:px-0 py-10">
      <h1 className="text-2xl font-extrabold uppercase mb-8 border-b pb-4">Giỏ Hàng Của Bạn</h1>
      
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <img src={item.image || 'https://via.placeholder.com/100'} alt={item.product_name} className="w-24 h-32 object-cover rounded-md" />
              
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-gray-900">{item.product_name}</h3>
                  <p className="text-sm text-gray-500 mt-1">Phân loại: {item.size} / {item.color}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="font-bold text-red-600">{formatPrice(item.final_price)}</span>
                    {item.discount_percent > 0 && (
                      <span className="text-sm text-gray-400 line-through">{formatPrice(item.base_price)}</span>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-between items-center mt-4">
                  <div className="flex items-center border rounded-lg overflow-hidden">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} className="p-2 hover:bg-gray-100 disabled:opacity-50"><Minus size={14} /></button>
                    <span className="w-10 text-center font-bold text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock} className="p-2 hover:bg-gray-100 disabled:opacity-50"><Plus size={14} /></button>
                  </div>
                  
                  <button onClick={() => removeItem(item.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="w-full lg:w-1/3">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-24">
            <h2 className="text-lg font-bold uppercase border-b pb-4 mb-4">Tóm tắt đơn hàng</h2>
            
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2"><Tag size={16} className="inline mr-1"/> Mã giảm giá</label>
              {!appliedCoupon ? (
                <>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Nhập mã..." 
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 border rounded-lg px-3 py-2 outline-none focus:border-ink-900 text-sm uppercase"
                    />
                    <button 
                      onClick={handleApplyCoupon}
                      disabled={applying || !couponCode}
                      className="bg-ink-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-black transition disabled:opacity-50"
                    >
                      {applying ? 'Đang áp dụng...' : 'Áp dụng'}
                    </button>
                  </div>
                  {couponError && <p className="text-red-500 text-xs mt-2">{couponError}</p>}
                </>
              ) : (
                <div className="flex justify-between items-center bg-green-50 border border-green-200 p-3 rounded-lg">
                  <div>
                    <p className="font-bold text-green-700 text-sm">{appliedCoupon.code}</p>
                    <p className="text-xs text-green-600">Đã giảm {formatPrice(appliedCoupon.discount)}</p>
                  </div>
                  <button onClick={handleRemoveCoupon} className="text-gray-400 hover:text-red-500 text-sm underline">Hủy</button>
                </div>
              )}
            </div>

            <div className="flex justify-between mb-3 text-gray-600 text-sm">
              <span>Tạm tính:</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between mb-3 text-gray-600 text-sm">
              <span>Phí vận chuyển:</span>
              <span>Miễn phí</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between mb-3 text-green-600 text-sm font-medium">
                <span>Giảm giá:</span>
                <span>- {formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t pt-4 mb-6 font-black text-xl text-gray-900">
              <span>Tổng cộng:</span>
              <span className="text-red-600">{formatPrice(finalTotal > 0 ? finalTotal : 0)}</span>
            </div>
            
            <button 
              onClick={() => navigate('/checkout', { state: { couponCode: appliedCoupon?.code } })}
              className="w-full bg-ink-900 text-white py-3 rounded-lg font-bold flex justify-center items-center gap-2 hover:bg-black transition"
            >
              Tiến hành thanh toán <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}