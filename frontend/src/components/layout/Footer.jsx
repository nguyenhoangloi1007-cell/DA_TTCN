import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-ink-200 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-1">
        <Link to="/" className="block mb-4">
  <img 
    src="/shopHL.jpg" 
    alt="Shop HL" 
    className="h-16 w-auto object-contain"
  />
</Link>
          <p className="text-ink-600 text-sm leading-relaxed mb-6">
            Nâng tầm phong cách của bạn với những thiết kế tối giản, hiện đại và chất lượng cao.
          </p>
          <div className="flex gap-4 text-ink-600">
        
    
  
          </div>
        </div>

        <div>
          <h4 className="font-bold mb-4 uppercase tracking-wider text-sm">Mua sắm</h4>
          <ul className="space-y-3 text-sm text-ink-600">
            <li><Link to="/shop?gender=male" className="hover:text-ink-900">Thời trang Nam</Link></li>
            <li><Link to="/shop?gender=female" className="hover:text-ink-900">Thời trang Nữ</Link></li>
            <li><Link to="/shop" className="hover:text-ink-900">Bộ sưu tập mới</Link></li>
            <li><Link to="/shop" className="hover:text-ink-900">Khuyến mãi</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-4 uppercase tracking-wider text-sm">Hỗ trợ</h4>
          <ul className="space-y-3 text-sm text-ink-600">
            <li><a href="#" className="hover:text-ink-900">Chính sách đổi trả</a></li>
            <li><a href="#" className="hover:text-ink-900">Chính sách bảo mật</a></li>
            <li><a href="#" className="hover:text-ink-900">Hướng dẫn chọn size</a></li>
            <li><a href="#" className="hover:text-ink-900">Liên hệ</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-4 uppercase tracking-wider text-sm">Đăng ký nhận tin</h4>
          <p className="text-sm text-ink-600 mb-4">Nhận thông báo về các bộ sưu tập mới và ưu đãi độc quyền.</p>
          <form className="flex">
            <input type="email" placeholder="Email của bạn" className="w-full px-4 py-2 border border-ink-200 rounded-l-lg focus:outline-none focus:border-ink-900" />
            <button className="bg-ink-900 text-white px-4 py-2 rounded-r-lg hover:bg-black transition">Gửi</button>
          </form>
        </div>
      </div>
       
    </footer>
 
);
}