import { useEffect, useState } from 'react';
import { ArrowRight, Loader2, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getHomeData } from '../api/clientApi';
import ProductCard from '../components/product/ProductCard';
import CouponPopup from '../components/coupon/CouponPopup'; // Thêm import


// Component phụ để tái sử dụng Layout cho các Section
const ProductSection = ({ title, products, isFlashSale = false }) => {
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

// Component Slider cho Banner
const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  // Mảng chứa 2 tấm ảnh (Lưu trong thư mục public)
  const images = [
    "/banner.png", 
    "/banner1.jpg" 
  ];

  // Tự động trượt sau mỗi 4 giây
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 7000);

    return () => clearInterval(timer); // Xóa bộ đếm khi component unmount
  }, [images.length]);

  return (
    // Thêm max-w-[1200px] để banner không tràn viền, mx-auto để căn giữa
    <div className="max-w-[1200px] mx-auto px-4 mt-6 mb-10">
      {/* Bo góc và đổ bóng nhẹ cho banner */}
      <section className="w-full relative overflow-hidden rounded-2xl shadow-sm bg-gray-100 group">
        
        {/* Đặt chiều cao cố định (VD: 500px trên PC, 300px trên mobile) */}
        <div 
          className="flex transition-transform duration-700 ease-in-out h-[300px] md:h-[400px] lg:h-[550px] w-full"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {images.map((img, index) => (
            <div key={index} className="w-full h-full flex-shrink-0 relative">
              {/* object-cover để ảnh tự cắt cho vừa khung mà không bị méo */}
              <img 
                src={img} 
                alt={`Banner ${index + 1}`} 
                className="w-full h-full  object-center block" 
              />
            </div>
          ))}
        </div>

        {/* Các dấu chấm (Dots) điều hướng */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                currentSlide === index 
                  ? 'bg-white w-6' 
                  : 'bg-white/50 hover:bg-white' 
              }`}
              aria-label={`Chuyển đến ảnh ${index + 1}`}
            />
          ))}
        </div>
      </section>
    </div>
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

  // Phân bổ dữ liệu
  const newProducts = data?.new_products?.slice(0, 5) || [];
  const bestSellers = data?.best_sellers?.slice(0, 5) || [];
  const flashSales = data?.flash_sales?.slice(0, 5) || [];
  const featuredProducts = data?.featured_products?.slice(0, 5) || [];

  return (
    <div className="pb-20">
            <CouponPopup /> {/* Thêm component vào đây */}

      
      {/* SECTION 1: BANNER SLIDER */}
      <HeroSlider />

      {/* SECTION 2: FLASH SALE */}
      <div className="bg-red-50/50 my-6 border-y border-red-100">
        <ProductSection title="Flash Sale - Giờ Vàng" products={flashSales} isFlashSale={true} />
      </div>

      {/* SECTION 3: SẢN PHẨM MỚI */}
      <ProductSection title="Sản phẩm mới" products={newProducts} />

      {/* SECTION 4: SẢN PHẨM BÁN CHẠY */}
      <ProductSection title="Sản phẩm bán chạy" products={bestSellers} />

      {/* SECTION 5: SẢN PHẨM NỔI BẬT */}
      <ProductSection title="Sản phẩm nổi bật" products={featuredProducts} />

      {/* Nếu Database chưa có sản phẩm nào */}
      {!loading && !newProducts.length && !featuredProducts.length && !flashSales.length && (
         <div className="text-center py-20 text-gray-500 font-medium">
            Hệ thống chưa có sản phẩm nào. Vui lòng vào trang Quản trị để thêm sản phẩm mới!
         </div>
      )}
    </div>
  );
}