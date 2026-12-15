import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    password_confirmation: '', 
    phone: '' 
  });
  
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  // State lưu thông báo lỗi
  const [errors, setErrors] = useState({});

  // Xử lý khi nhập liệu
  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    // Chặn nhập chữ/ký tự vào ô Số điện thoại (chỉ cho nhập số)
    if (name === 'phone') {
      newValue = value.replace(/[^0-9]/g, '');
    }

    setFormData({ ...formData, [name]: newValue });
    
    // Xóa thông báo lỗi của ô đó khi người dùng bắt đầu sửa lại
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  // Hàm kiểm tra dữ liệu
  const validateForm = () => {
    const newErrors = {};

    // 1. Họ và tên: Không số/ký tự, tối thiểu 6 từ
    if (!formData.name.trim()) {
      newErrors.name = 'Vui lòng nhập họ và tên';
    } else {
      const nameRegex = /^[\p{L}\s]+$/u; // Chỉ cho phép chữ và khoảng trắng
      const wordCount = formData.name.trim().split(/\s+/).length;
      
      if (!nameRegex.test(formData.name)) {
        newErrors.name = 'Họ tên không được chứa số hoặc ký tự đặc biệt';
      } else if (formData.name.trim().length < 6) {
        newErrors.name = 'Họ tên phải có tối thiểu 6 từ';
      }
    }

    // 2. Email: Đúng định dạng
    if (!formData.email) {
      newErrors.email = 'Vui lòng nhập email';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Email không đúng định dạng';
      }
    }

    // 3. Số điện thoại: Bắt buộc 10 số
    if (!formData.phone) {
      newErrors.phone = 'Vui lòng nhập số điện thoại';
    } else if (formData.phone.length !== 10) {
      newErrors.phone = 'Số điện thoại phải có đúng 10 chữ số';
    }

    // 4. Mật khẩu
    if (!formData.password) {
      newErrors.password = 'Vui lòng nhập mật khẩu';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    }

    // 5. Xác nhận mật khẩu
    if (!formData.password_confirmation) {
      newErrors.password_confirmation = 'Vui lòng xác nhận mật khẩu';
    } else if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = 'Mật khẩu xác nhận không khớp';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
    const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Chạy validate frontend trước
    if (!validateForm()) return;

    const res = await register(formData);
    
    if (res.success) {
      navigate('/');
    } else {
      // NẾU BACKEND BÁO LỖI (VD: Email đã tồn tại)
      if (res.errors) {
        // Cập nhật lỗi vào state để hiển thị chữ đỏ dưới ô input
        const backendErrors = {};
        if (res.errors.email) backendErrors.email = res.errors.email[0];
        if (res.errors.phone) backendErrors.phone = res.errors.phone[0];
        if (res.errors.name) backendErrors.name = res.errors.name[0];
        
        setErrors({ ...errors, ...backendErrors });
      } else {
        // Nếu là lỗi chung chung khác
        alert(res.message || 'Có lỗi xảy ra');
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 py-10">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-gray-100">
        <h2 className="text-2xl font-bold text-center mb-8 text-gray-900">Tạo tài khoản</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Họ và tên */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Họ và tên</label>
            <input 
              type="text" 
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-1 transition ${errors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-gray-900 focus:ring-gray-900'}`} 
            />
            {/* Hiển thị lỗi nếu có */}
            {errors.name && <p className="text-red-500 text-xs mt-1.5">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Email</label>
            <input 
              type="text" 
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-1 transition ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-gray-900 focus:ring-gray-900'}`} 
            />
            {errors.email && <p className="text-red-500 text-xs mt-1.5">{errors.email}</p>}
          </div>

          {/* Số điện thoại */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Số điện thoại</label>
            <input 
              type="text" 
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              maxLength="10"
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-1 transition ${errors.phone ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-gray-900 focus:ring-gray-900'}`} 
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1.5">{errors.phone}</p>}
          </div>

          {/* Mật khẩu */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Mật khẩu</label>
            <input 
              type="password" 
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-1 transition ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-gray-900 focus:ring-gray-900'}`} 
            />
            {errors.password && <p className="text-red-500 text-xs mt-1.5">{errors.password}</p>}
          </div>

          {/* Xác nhận mật khẩu */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Xác nhận mật khẩu</label>
            <input 
              type="password" 
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-1 transition ${errors.password_confirmation ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-gray-900 focus:ring-gray-900'}`} 
            />
            {errors.password_confirmation && <p className="text-red-500 text-xs mt-1.5">{errors.password_confirmation}</p>}
          </div>

          <button 
            disabled={isLoading} 
            type="submit" 
            className="w-full bg-black text-white py-3.5 rounded-lg font-bold hover:bg-gray-800 transition disabled:opacity-50 mt-6"
          >
            {isLoading ? 'Đang xử lý...' : 'Đăng ký'}
          </button>
        </form>
      </div>
    </div>
  );
}