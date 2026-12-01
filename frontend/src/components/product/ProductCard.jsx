import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';

export default function ProductCard({ product }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  // Sử dụng product.price thay vì product.base_price
  const finalPrice = product.final_price || product.price || 0;
  const basePrice = product.price || 0;
  const discount = product.discount_percent || 0;
  const imageUrl = product.image || 'https://via.placeholder.com/500';

  return (
    <div className="group relative flex flex-col bg-surface rounded-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-hover border border-transparent hover:border-ink-200">
      
      {/* Phần Ảnh (Tỷ lệ 3:4) */}
      <Link to={`/product/${product.slug}`} className="relative aspect-[3/4] rounded-t-lg overflow-hidden bg-gray-100 block">
        <img 
          src={imageUrl} 
          alt={product.name} 
          className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
        />
        
        {/* Tag giảm giá */}
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-red-700 text-white text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider rounded-sm shadow-sm">
            -{discount}%
          </span>
        )}

        {/* Nút Thêm vào giỏ */}
        <button className="absolute bottom-2 right-2 bg-white p-2 rounded-full shadow-md opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-ink-900 hover:text-white">
          <ShoppingCart size={16} />
        </button>
      </Link>

      {/* Phần Thông tin */}
      <div className="flex-1 flex flex-col p-3">
        {/* Sửa lại hiển thị thương hiệu động */}
        <p className="text-[10px] text-ink-600 uppercase tracking-widest mb-1 font-bold">
  {typeof product.brand === 'object' ? product.brand?.name : (product.brand || 'MONOTHREADS')}
</p>
        <Link to={`/product/${product.slug}`} className="font-bold text-xs leading-snug line-clamp-2 hover:text-red-700 transition-colors mb-2 uppercase tracking-wide">
          {product.name}
        </Link>
        
        {/* Giá */}
        <div className="mt-auto flex items-center gap-1.5 flex-wrap">
          <span className="font-black text-sm text-ink-900">
            {formatPrice(finalPrice)}
          </span>
          {discount > 0 && (
            <span className="text-[11px] text-ink-600 line-through font-medium">
              {formatPrice(basePrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}