import { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { getActiveCoupons } from '../../api/clientApi';
import CouponCard from './CouponCard';

export default function CouponPopup() {
  const [coupons, setCoupons] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Kiểm tra xem đã hiển thị trong phiên này chưa (tránh làm phiền người dùng F5 liên tục)
    const hasSeenPopup = sessionStorage.getItem('hasSeenCouponPopup');
    
    const fetchCoupons = async () => {
      try {
        const res = await getActiveCoupons();
        if (res.data && res.data.length > 0) {
          setCoupons(res.data);
          if (!hasSeenPopup) {
            setIsOpen(true);
            sessionStorage.setItem('hasSeenCouponPopup', 'true');
          }
        }
      } catch (error) {
        console.error("Lỗi lấy mã khuyến mãi", error);
      }
    };
    fetchCoupons();
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Header Popup */}
        <div className="bg-gradient-to-r from-red-600 to-red-500 p-5 text-center relative">
          <button 
            onClick={() => setIsOpen(false)}
            className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
          <Sparkles className="text-yellow-300 mx-auto mb-2" size={32} />
          <h2 className="text-2xl font-black text-white uppercase tracking-wider">Ưu Đãi Đặc Biệt</h2>
          <p className="text-red-100 text-sm mt-1">Nhập mã để nhận ưu đãi ngay hôm nay!</p>
        </div>

        {/* Danh sách mã */}
        <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3 bg-gray-50">
          {coupons.map((coupon) => (
            <CouponCard key={coupon.id} coupon={coupon} />
          ))}
        </div>

        <div className="p-4 border-t border-gray-100 bg-white text-center">
          <button 
            onClick={() => setIsOpen(false)}
            className="text-sm font-semibold text-gray-500 hover:text-ink-900 transition-colors"
          >
            Đóng và tiếp tục mua sắm
          </button>
        </div>
      </div>
    </div>
  );
}