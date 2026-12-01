import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', password_confirmation: '', phone: '' });
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await register(formData);
    if (res.success) navigate('/');
    else alert(res.message);
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 py-10">
      <div className="w-full max-w-md bg-surface p-8 rounded-2xl shadow-soft">
        <h2 className="text-2xl font-bold text-center mb-6">Tạo tài khoản</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-600 mb-1">Họ và tên</label>
            <input type="text" required onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:outline-none focus:border-ink-900 focus:ring-1 focus:ring-ink-900 transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-600 mb-1">Email</label>
            <input type="email" required onChange={e => setFormData({...formData, email: e.target.value})}
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:outline-none focus:border-ink-900 focus:ring-1 focus:ring-ink-900 transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-600 mb-1">Số điện thoại</label>
            <input type="text" onChange={e => setFormData({...formData, phone: e.target.value})}
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:outline-none focus:border-ink-900 focus:ring-1 focus:ring-ink-900 transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-600 mb-1">Mật khẩu</label>
            <input type="password" required onChange={e => setFormData({...formData, password: e.target.value})}
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:outline-none focus:border-ink-900 focus:ring-1 focus:ring-ink-900 transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-600 mb-1">Xác nhận mật khẩu</label>
            <input type="password" required onChange={e => setFormData({...formData, password_confirmation: e.target.value})}
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:outline-none focus:border-ink-900 focus:ring-1 focus:ring-ink-900 transition" />
          </div>
          <button disabled={isLoading} type="submit" className="w-full bg-ink-900 text-white py-2.5 rounded-lg font-medium hover:bg-black transition disabled:opacity-50 mt-2">
            {isLoading ? 'Đang xử lý...' : 'Đăng ký'}
          </button>
        </form>
      </div>
    </div>
  );
}