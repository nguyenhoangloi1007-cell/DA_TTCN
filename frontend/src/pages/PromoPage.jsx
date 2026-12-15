import { useState, useEffect } from 'react';
import { Tag, Loader2 } from 'lucide-react';
import { getActiveCoupons } from '../api/clientApi';
import CouponCard from '../components/coupon/CouponCard';

export default function PromoPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await getActiveCoupons();
        setCoupons(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin mx-auto text-red-500" size={40} /></div>;

  return (
    <div className="w-full lg:w-[70%] mx-auto px-4 py-12 min-h-[60vh]">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-black uppercase text-gray-900 mb-2 flex items-center justify-center gap-2">
          <Tag className="text-red-600" /> Kho Mã Giảm Giá
        </h1>
        <p className="text-gray-500">Lưu ngay các mã giảm giá độc quyền từ MonoThreads để mua sắm tiết kiệm hơn!</p>
      </div>

      {coupons.length === 0 ? (
        <div className="text-center text-gray-500 bg-gray-50 p-10 rounded-xl border border-gray-200">
          Hiện tại chưa có mã giảm giá nào khả dụng. Hãy quay lại sau nhé!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {coupons.map((coupon) => (
            <CouponCard key={coupon.id} coupon={coupon} />
          ))}
        </div>
      )}
    </div>
  );
}