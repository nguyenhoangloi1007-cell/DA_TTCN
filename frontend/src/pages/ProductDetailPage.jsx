import { useState, useEffect, useRef } from 'react'; // Thêm useRef
import { Link, useParams } from 'react-router-dom';
import { Star, Minus, Plus, ShoppingBag, Truck, RefreshCw, ShieldCheck, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { getProductDetail, getProductReviews, submitReview } from '../api/clientApi';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import ProductCard from '../components/product/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { addToCart } = useCartStore();
  const { user } = useAuthStore();
  
  // States Sản phẩm
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mainImage, setMainImage] = useState('');
  const [currentImages, setCurrentImages] = useState([]); 
  const [selectedColorId, setSelectedColorId] = useState(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [availableSizes, setAvailableSizes] = useState([]); 
  const [quantity, setQuantity] = useState(1);

  // States Đánh giá
  const [reviews, setReviews] = useState([]);
  const [visibleReviews, setVisibleReviews] = useState(5);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Tham chiếu đến thanh trượt sản phẩm liên quan
  const relatedSliderRef = useRef(null);
  
  const scrollRelated = (direction) => {
    if (relatedSliderRef.current) {
      const scrollAmount = relatedSliderRef.current.clientWidth / 4; // Trượt 1 ô (1/4 chiều rộng)
      relatedSliderRef.current.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    }
  };

  // Fetch dữ liệu sản phẩm và đánh giá
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prodRes, revRes] = await Promise.all([
          getProductDetail(slug),
          getProductReviews(slug)
        ]);
        
        const data = prodRes.data;
        setProduct(data);
        setRelatedProducts(data.related_products || []);
        setReviews(revRes.data || []);
        
        if (data.variants && data.variants.length > 0) {
          setSelectedColorId(data.variants[0].color_id);
          setSelectedColor(data.variants[0].color_name);
          setSelectedSize(data.variants[0].size);
        }
      } catch (error) {
        console.error("Lỗi lấy dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  // Cập nhật ảnh và size khi đổi màu
  useEffect(() => {
    if (!product || !selectedColorId) return;
    const imagesForColor = product.images.filter(img => img.color_id == selectedColorId).map(img => img.url);
    setCurrentImages(imagesForColor);
    if (imagesForColor.length > 0) setMainImage(imagesForColor[0]);

    const variantsForColor = product.variants.filter(v => v.color_id == selectedColorId);
    const uniqueSizes = [...new Set(variantsForColor.map(v => v.size))];
    setAvailableSizes(uniqueSizes);

    if (!uniqueSizes.includes(selectedSize) && uniqueSizes.length > 0) {
      setSelectedSize(uniqueSizes[0]);
    }
  }, [selectedColorId, product]); 

  // Tính toán giá và tồn kho
  const currentVariant = product?.variants?.find(v => v.size === selectedSize && v.color_id == selectedColorId);
  const currentPrice = currentVariant?.price || 0;
  const currentStock = currentVariant?.stock || 0;
  const finalPrice = (product?.discount_percent > 0 && currentPrice > 0)
    ? currentPrice * (100 - product.discount_percent) / 100 : currentPrice;

  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  
  const handleQuantity = (type) => {
    if (type === 'minus' && quantity > 1) setQuantity(quantity - 1);
    if (type === 'plus' && quantity < currentStock) setQuantity(quantity + 1);
  };

  const handleAddToCart = async () => {
    if (!currentVariant) return alert('Vui lòng chọn phân loại');
    if (currentStock <= 0) return alert('Sản phẩm này đã hết hàng');
    const res = await addToCart(currentVariant.id, quantity);
    if (res.success) alert('Đã thêm vào giỏ hàng!');
    else alert(res.message);
  };

  // Xử lý Gửi Đánh Giá
  const handleSubmitReview = async () => {
    if (!newComment.trim()) return alert('Vui lòng nhập nội dung đánh giá');
    try {
      setSubmittingReview(true);
      await submitReview(slug, { rating: newRating, content: newComment });
      alert('Gửi đánh giá thành công! Vui lòng chờ quản trị viên duyệt.');
      setNewComment('');
      setNewRating(5);
    } catch (error) {
      alert(error.message || 'Lỗi gửi đánh giá');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-[60vh]"><Loader2 className="animate-spin text-ink-900" size={40} /></div>;
  }
  if (!product) {
    return <div className="text-center py-20"><h2 className="text-2xl font-bold">Sản phẩm không tồn tại!</h2></div>;
  }

  const uniqueColors = Array.from(new Map(product.variants.map(v => [v.color_id, v])).values()).map(v => ({ id: v.color_id, name: v.color_name, hex: v.color_hex }));

  return (
    // Thêm overflow-hidden cho toàn trang để chống tràn
    <div className="bg-background pb-20 w-full overflow-hidden">
      
      {/* Breadcrumb - max-w để không bị giãn */}
      <div className="w-full lg:w-[60%] max-w-[1200px] mx-auto px-4 md:px-0 py-6 text-sm text-ink-600 font-medium">
        <Link to="/" className="hover:text-ink-900 transition">Trang chủ</Link><span className="mx-2">/</span>
        <Link to="/shop" className="hover:text-ink-900 transition">Sản phẩm</Link><span className="mx-2">/</span>
        <span className="text-ink-900 font-bold uppercase">{product.name}</span>
      </div>

      {/* THÔNG TIN SẢN PHẨM - Thêm min-w-0 để chặn Grid bị vỡ */}
      <div className="w-full lg:w-[60%] max-w-[1200px] mx-auto px-4 md:px-0 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mb-16">
        
        {/* Cột Trái: Ảnh (min-w-0 cực kỳ quan trọng ở đây) */}
        <div className="flex flex-col gap-3 w-full min-w-0">
          <div className="w-full aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden shadow-sm relative group">
            {product.discount_percent > 0 && (
              <span className="absolute top-3 left-3 z-10 bg-red-700 text-white text-xs font-bold px-2.5 py-1 uppercase rounded-sm">-{product.discount_percent}%</span>
            )}
            {/* Dùng absolute inset-0 để ảnh không bao giờ đẩy khung to ra */}
            <img 
              src={mainImage} 
              alt={product.name} 
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" 
            />
          </div>
          
          <div className="grid grid-cols-4 gap-2 w-full min-w-0">
            {currentImages.map((img, index) => (
              <div 
                key={index} 
                onClick={() => setMainImage(img)} 
                className={`relative aspect-square rounded-md overflow-hidden cursor-pointer border-2 ${mainImage === img ? 'border-ink-900' : 'border-transparent'}`}
              >
                <img src={img} alt={`Thumb ${index}`} className="absolute inset-0 w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Cột Phải: Info (min-w-0) */}
        <div className="flex flex-col justify-center w-full min-w-0">
          <p className="text-xs font-bold text-ink-600 uppercase tracking-widest mb-2">{product.brand}</p>
          <h1 className="text-2xl md:text-3xl font-extrabold uppercase leading-tight mb-4">{product.name}</h1>
          
          <div className="flex items-center gap-4 mb-5">
            <div className="flex items-center gap-1 text-yellow-500">
              {[1,2,3,4,5].map(star => (
                <Star key={star} size={16} className={star <= Math.round(product.rating_avg || 0) ? "fill-yellow-500" : "text-gray-300"} />
              ))}
            </div>
            <span className="text-sm text-ink-600 font-medium">({product.rating_count || 0} đánh giá)</span>
          </div>

          <div className="flex items-end gap-3 mb-6 pb-6 border-b border-ink-200">
            <span className="text-2xl md:text-3xl font-black text-red-700">{formatPrice(finalPrice)}</span>
            {product.discount_percent > 0 && <span className="text-base text-ink-600 line-through mb-1">{formatPrice(currentPrice)}</span>}
          </div>

          <div className="mb-5">
            <span className="block text-sm font-bold uppercase mb-2">Màu sắc: <span className="text-ink-600 font-normal normal-case">{selectedColor}</span></span>
            <div className="flex flex-wrap gap-3">
              {uniqueColors.map((color) => (
                <button key={color.id} onClick={() => { setSelectedColorId(color.id); setSelectedColor(color.name); }}
                  className={`w-9 h-9 rounded-full border-2 ${selectedColorId === color.id ? 'border-ink-900 scale-110 shadow-md' : 'border-ink-200'}`} style={{ backgroundColor: color.hex }} />
              ))}
            </div>
          </div>

          <div className="mb-4">
            <span className="block text-sm font-bold uppercase mb-2">Kích thước</span>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((size) => (
                <button key={size} onClick={() => setSelectedSize(size)} className={`w-11 h-11 flex items-center justify-center font-bold border rounded-sm ${selectedSize === size ? 'bg-ink-900 text-white' : 'bg-white'}`}>{size}</button>
              ))}
            </div>
          </div>

          <div className="mb-6 text-sm">
            {currentStock > 0 ? <span className="text-gray-600">Tình trạng: <strong className="text-green-600">Còn {currentStock} sản phẩm</strong></span> : <span className="text-red-600 font-bold">Tạm hết hàng</span>}
          </div>

          <div className="flex gap-4 mb-8">
            <div className="flex items-center border border-ink-200 rounded-sm bg-white shrink-0">
              <button onClick={() => handleQuantity('minus')} disabled={quantity <= 1} className="w-11 h-11 flex items-center justify-center disabled:opacity-50"><Minus size={16} /></button>
              <input type="text" value={quantity} readOnly className="w-11 h-11 text-center font-bold outline-none" />
              <button onClick={() => handleQuantity('plus')} disabled={quantity >= currentStock} className="w-11 h-11 flex items-center justify-center disabled:opacity-50"><Plus size={16} /></button>
            </div>
            <button onClick={handleAddToCart} disabled={currentStock <= 0} className="flex-1 bg-ink-900 text-white font-bold uppercase flex items-center justify-center gap-2 rounded-sm disabled:bg-gray-300">
              <ShoppingBag size={18} /> {currentStock > 0 ? 'Thêm vào giỏ' : 'Đã hết hàng'}
            </button>
          </div>

          <div className="bg-gray-50 p-5 rounded-lg flex flex-col gap-3 border border-ink-200 text-sm">
            <div className="flex items-center gap-3"><Truck size={18} className="shrink-0" /> Miễn phí vận chuyển cho đơn hàng từ 500K</div>
            <div className="flex items-center gap-3"><RefreshCw size={18} className="shrink-0" /> Đổi trả trong vòng 7 ngày nếu lỗi</div>
            <div className="flex items-center gap-3"><ShieldCheck size={18} className="shrink-0" /> Cam kết 100% chính hãng</div>
          </div>
        </div>
      </div>

      {/* MÔ TẢ SẢN PHẨM */}
      <div className="w-full lg:w-[60%] max-w-[1200px] mx-auto px-4 md:px-0 mb-10">
        <div className="border-t border-ink-200 pt-10">
          <h2 className="text-xl font-extrabold uppercase mb-4">Chi tiết sản phẩm</h2>
          <div className="text-ink-600 text-sm leading-relaxed max-w-4xl">
            <p className="mb-4">{product.description || 'Chưa có mô tả.'}</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Chất liệu: {product.material || 'Đang cập nhật'}</li>
              <li>Danh mục: {product.category}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* ĐÁNH GIÁ SẢN PHẨM */}
      <div className="w-full lg:w-[60%] max-w-[1200px] mx-auto px-4 md:px-0 mb-16">
        <div className="border-t border-ink-200 pt-10">
          <h2 className="text-xl font-extrabold uppercase mb-6">Đánh giá sản phẩm</h2>
          
          <div className="flex flex-col md:flex-row gap-8">
            {/* Cột trái: Điểm trung bình & Form gửi đánh giá */}
            <div className="w-full md:w-1/3 min-w-0">
              <div className="bg-gray-50 p-6 rounded-xl border border-ink-200 text-center mb-6">
                <p className="text-4xl font-black text-ink-900 mb-2">{product.rating_avg || 0} <span className="text-lg text-gray-500 font-normal">/ 5</span></p>
                <div className="flex justify-center text-yellow-500 mb-2">
                   {[1,2,3,4,5].map(star => (
                     <Star key={star} size={20} className={star <= Math.round(product.rating_avg || 0) ? "fill-yellow-500" : "text-gray-300"} />
                   ))}
                </div>
                <p className="text-sm text-gray-600">Dựa trên {product.rating_count || 0} đánh giá</p>
              </div>

              {/* Form gửi đánh giá */}
              {user ? (
                <div className="bg-white p-5 rounded-xl border border-ink-200">
                  <h3 className="font-bold text-sm mb-3">Viết đánh giá của bạn</h3>
                  <div className="flex gap-1 mb-3">
                    {[1,2,3,4,5].map(star => (
                      <button key={star} onClick={() => setNewRating(star)} type="button" className="hover:scale-110 transition-transform">
                        <Star size={24} className={star <= newRating ? "fill-yellow-500 text-yellow-500" : "text-gray-300"} />
                      </button>
                    ))}
                  </div>
                  <textarea 
                    value={newComment} 
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                    className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:border-ink-900 h-24 resize-none mb-3"
                  ></textarea>
                  <button onClick={handleSubmitReview} disabled={submittingReview} className="w-full bg-ink-900 text-white py-2 rounded-lg font-bold text-sm hover:bg-black transition disabled:opacity-50">
                    {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                  </button>
                  <p className="text-xs text-gray-500 mt-2 text-center">Đánh giá sẽ được hiển thị sau khi Admin duyệt.</p>
                </div>
              ) : (
                <div className="bg-blue-50 p-4 rounded-xl text-center text-sm text-blue-800 border border-blue-100">
                  Vui lòng <Link to="/login" className="font-bold underline">đăng nhập</Link> để viết đánh giá.
                </div>
              )}
            </div>

            {/* Cột phải: Danh sách đánh giá */}
            <div className="w-full md:w-2/3 min-w-0">
              {reviews.length === 0 ? (
                <div className="text-center py-10 bg-white border border-ink-200 rounded-xl">
                  <p className="text-gray-500">Chưa có đánh giá nào cho sản phẩm này.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.slice(0, visibleReviews).map(review => (
                    <div key={review.id} className="bg-white p-5 rounded-xl border border-ink-200">
                      <div className="flex items-center gap-3 mb-2">
                        <img 
                          src={review.user?.avatar || `https://ui-avatars.com/api/?name=${review.user?.name}&background=random`} 
                          alt={review.user?.name} 
                          className="w-10 h-10 rounded-full object-cover shrink-0" 
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate">{review.user?.name || 'Khách hàng'}</p>
                          <div className="flex text-yellow-500">
                            {[1,2,3,4,5].map(star => (
                              <Star key={star} size={12} className={star <= review.rating ? "fill-yellow-500" : "text-gray-300"} />
                            ))}
                          </div>
                        </div>
                        <span className="ml-auto text-xs text-gray-400 shrink-0">{new Date(review.created_at).toLocaleDateString('vi-VN')}</span>
                      </div>
                      <p className="text-sm text-gray-700 mt-2 break-words">{review.content}</p>
                    </div>
                  ))}

                  {/* Nút Xem thêm / Ẩn bớt */}
                  {reviews.length > 5 && (
                    <div className="text-center pt-4">
                      {visibleReviews < reviews.length ? (
                        <button onClick={() => setVisibleReviews(prev => prev + 5)} className="px-6 py-2 border border-ink-900 text-ink-900 font-bold rounded-full text-sm hover:bg-ink-900 hover:text-white transition">
                          Xem thêm đánh giá
                        </button>
                      ) : (
                        <button onClick={() => setVisibleReviews(5)} className="px-6 py-2 border border-gray-300 text-gray-600 font-bold rounded-full text-sm hover:bg-gray-50 transition">
                          Ẩn bớt
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* GỢI Ý SẢN PHẨM LIÊN QUAN (Dạng thanh trượt ngang) */}
      {relatedProducts.length > 0 && (
        <div className="w-full lg:w-[70%] max-w-[1400px] mx-auto px-4 md:px-0 mt-16 mb-10">
          <div className="border-t border-ink-200 pt-10">
            <h2 className="text-xl font-extrabold uppercase mb-6 text-center">Sản phẩm liên quan</h2>
            
            <div className="relative">
              {/* Nút Trượt Trái */}
              {relatedProducts.length > 4 && (
                <button 
                  onClick={() => scrollRelated(-1)} 
                  className="absolute left-0 top-1/2 -translate-y-1/2 -ml-4 z-10 bg-white p-2 rounded-full shadow-md border border-gray-100 hover:bg-gray-50 hover:scale-110 transition-all text-gray-700"
                >
                  <ChevronLeft size={24} />
                </button>
              )}

              {/* Thanh trượt chứa sản phẩm */}
              <div 
                ref={relatedSliderRef}
                className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }} // Ẩn thanh cuộn trên Firefox/IE
              >
                {/* CSS ẩn thanh cuộn trên Chrome/Safari */}
                <style>{`.flex::-webkit-scrollbar { display: none; }`}</style>
                
                {relatedProducts.map((p) => (
                  <div 
                    key={p.id} 
                    // Chiều rộng: Mobile 2 cột (50%), Desktop 4 cột (25%)
                    className="min-w-[calc(50%-0.5rem)] sm:min-w-[calc(33.333%-0.66rem)] md:min-w-[calc(25%-0.75rem)] snap-start"
                  >
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>

              {/* Nút Trượt Phải */}
              {relatedProducts.length > 4 && (
                <button 
                  onClick={() => scrollRelated(1)} 
                  className="absolute right-0 top-1/2 -translate-y-1/2 -mr-4 z-10 bg-white p-2 rounded-full shadow-md border border-gray-100 hover:bg-gray-50 hover:scale-110 transition-all text-gray-700"
                >
                  <ChevronRight size={24} />
                </button>
              )}
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}