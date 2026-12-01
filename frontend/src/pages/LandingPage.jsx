import { useEffect, useState } from 'react';
import { ArrowRight, Loader2, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getHomeData } from '../api/clientApi';
import ProductCard from '../components/product/ProductCard';

// --- COMPONENT PHỤ ĐỂ TÁI SỬ DỤNG LAYOUT CHO CÁC SECTION ---
const ProductSection = ({ title, products, isFlashSale = false }) => {
  // Nếu không có sản phẩm nào thì ẩn luôn cả section
  if (!products || products.length === 0) return null;

  return (
    <section className="max-w-[1400px] mx-auto px-6 py-8">
      <div className="flex justify-between items-end mb-6 border-b border-ink-200 pb-3">
        <div className="flex items-center gap-2">
          {isFlashSale && <Zap className="text-red-600 fill-red-600 animate-pulse" size={24} />}
          <h2 className={`text-xl font-extrabold tracking-tight uppercase ${isFlashSale ? 'text-red-600' : 'text-ink-900'}`}>
            {title}
          </h2>
        </div>
        <Link to="/shop" className="hidden md:flex items-center gap-1 text-xs font-bold hover:text-red-700 transition uppercase tracking-widest">
          Xem tất cả <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default function LandingPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getHomeData();
        setData(res.data);
      } catch (error) {
        console.error("Lỗi lấy dữ liệu trang chủ:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin text-ink-900" size={40} />
      </div>
    );
  }

  // Phân bổ dữ liệu thật từ API
  const newProducts = data?.new_products?.slice(0, 5) || [];
  const bestSellers = data?.best_sellers?.slice(0, 5) || [];
  const flashSales = data?.flash_sales?.slice(0, 5) || [];
  const featuredProducts = data?.featured_products?.slice(0, 8) || [];

  return (
    <div className="pb-20">
      
      {/* SECTION 1: BANNER */}
      <section className="w-full bg-[#f0f0f0] relative overflow-hidden mb-6">
        <div className="max-w-[1400px] mx-auto flex justify-center">
            <img 
              src="/banner1.jpg" 
              alt="Banner" 
              className="w-full h-auto object-cover mix-blend-multiply"
            />
        </div>
      </section>

      {/* SECTION 2-5 */}
      <ProductSection title="Sản phẩm mới" products={newProducts} />
      <ProductSection title="Sản phẩm bán chạy" products={bestSellers} />
      
      {/* Section Flash Sale (Có icon tia sét) */}
      <div className="bg-red-50/50 my-6 border-y border-red-100">
        <ProductSection title="Flash Sale" products={flashSales} isFlashSale={true} />
      </div>

      <ProductSection title="Sản phẩm nổi bật" products={featuredProducts} />

      {/* Nếu Database chưa có sản phẩm nào, hiện thông báo */}
      {!loading && !newProducts.length && !featuredProducts.length && (
         <div className="text-center py-20 text-gray-500 font-medium">
            Hệ thống chưa có sản phẩm nào. Vui lòng vào trang Quản trị để thêm sản phẩm mới!
         </div>
      )}
    </div>
  );
}