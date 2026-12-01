import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(email, password);
    if (res.success) {
      // Nếu là admin thì vào /admin, ngược lại về trang chủ
      if (res.user.roles?.includes('admin')) navigate('/admin');
      else navigate('/');
    } else {
      alert(res.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md bg-surface p-8 rounded-2xl shadow-soft">
        <h2 className="text-2xl font-bold text-center mb-6">Đăng nhập</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-600 mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:outline-none focus:border-ink-900 focus:ring-1 focus:ring-ink-900 transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-600 mb-1">Mật khẩu</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:outline-none focus:border-ink-900 focus:ring-1 focus:ring-ink-900 transition" />
          </div>
          <button disabled={isLoading} type="submit" className="w-full bg-ink-900 text-white py-2.5 rounded-lg font-medium hover:bg-black transition disabled:opacity-50">
            {isLoading ? 'Đang xử lý...' : 'Đăng nhập'}
          </button>
        </form>
        <p className="text-center text-sm text-ink-600 mt-6">
          Chưa có tài khoản? <Link to="/register" className="text-ink-900 font-semibold hover:underline">Đăng ký ngay</Link>
        </p>
      </div>
    </div>
  );
}