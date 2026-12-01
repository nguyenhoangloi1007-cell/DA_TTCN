import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ArrowRight, Loader2 } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

export default function CartPage() {
  const { items, total, loading, fetchCart, updateQuantity, removeItem } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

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
        {/* Danh sách sản phẩm */}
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
                  {/* Nút tăng giảm */}
                  <div className="flex items-center border rounded-lg overflow-hidden">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} className="p-2 hover:bg-gray-100 disabled:opacity-50"><Minus size={14} /></button>
                    <span className="w-10 text-center font-bold text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock} className="p-2 hover:bg-gray-100 disabled:opacity-50"><Plus size={14} /></button>
                  </div>
                  
                  {/* Nút xóa */}
                  <button onClick={() => removeItem(item.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tóm tắt đơn hàng */}
        <div className="w-full lg:w-1/3">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-24">
            <h2 className="text-lg font-bold uppercase border-b pb-4 mb-4">Tóm tắt đơn hàng</h2>
            <div className="flex justify-between mb-3 text-gray-600">
              <span>Tạm tính:</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between mb-3 text-gray-600">
              <span>Phí vận chuyển:</span>
              <span>Miễn phí</span>
            </div>
            <div className="flex justify-between border-t pt-4 mb-6 font-black text-xl text-gray-900">
              <span>Tổng cộng:</span>
              <span className="text-red-600">{formatPrice(total)}</span>
            </div>
            <button 
              onClick={() => navigate('/checkout')}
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