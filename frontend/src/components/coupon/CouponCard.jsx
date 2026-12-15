import { Ticket, Copy, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

export default function CouponCard({ coupon }) {
  const [copied, setCopied] = useState(false);
  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const handleCopy = () => {
    navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex bg-white border border-red-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Cột trái: Hình ảnh/Giá trị */}
      <div className="bg-red-50 p-4 flex flex-col items-center justify-center border-r border-red-200 border-dashed min-w-[100px]">
        <Ticket className="text-red-500 mb-1" size={24} />
        <span className="font-black text-red-600 text-lg">
          {coupon.type === 'percent' ? `${coupon.value}%` : `${coupon.value / 1000}k`}
        </span>
      </div>
      
      {/* Cột phải: Thông tin */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <p className="font-bold text-gray-900 text-lg uppercase tracking-wider">{coupon.code}</p>
          <p className="text-xs text-gray-500 mt-1">
            Đơn tối thiểu: <span className="font-semibold">{formatPrice(coupon.min_order_value)}</span>
          </p>
          <p className="text-xs text-red-500 mt-1">HSD: {new Date(coupon.end_date).toLocaleDateString('vi-VN')}</p>
        </div>
        
        <button 
          onClick={handleCopy}
          className={`mt-3 flex items-center justify-center gap-2 w-full py-1.5 rounded text-sm font-bold transition-colors ${copied ? 'bg-green-100 text-green-700' : 'bg-ink-900 text-white hover:bg-black'}`}
        >
          {copied ? <><CheckCircle2 size={14}/> Đã chép</> : <><Copy size={14}/> Sao chép mã</>}
        </button>
      </div>
    </div>
  );
}