import { useState, useEffect } from 'react';
import { Search, Lock, Unlock, Edit, X } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useAuthStore } from '../../store/useAuthStore';

export default function AdminUserPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const { user: currentUser } = useAuthStore();

  // State cho Modal Sửa
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUsers = async (searchKeyword = '') => {
    try {
      setLoading(true);
      const res = await adminApi.getUsers(searchKeyword);
      setUsers(res.data.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách người dùng", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(keyword);
  };

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'locked' : 'active';
    const action = newStatus === 'locked' ? 'khóa' : 'mở khóa';
    
    if (window.confirm(`Bạn có chắc chắn muốn ${action} tài khoản của ${user.name}?`)) {
      try {
        await adminApi.updateUserStatus(user.id, newStatus);
        fetchUsers(keyword);
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const handleChangeRole = async (user, newRole) => {
    if (user.role === newRole) return;
    const action = newRole === 'admin' ? 'cấp quyền Quản trị viên' : 'giáng xuống Khách hàng';
    
    if (window.confirm(`Bạn có chắc chắn muốn ${action} cho ${user.name}?`)) {
      try {
        await adminApi.updateUserRole(user.id, newRole);
        fetchUsers(keyword);
      } catch (error) {
        alert(error.message);
      }
    }
  };

  // Mở Modal Sửa
  const handleEditClick = (user) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, phone: user.phone || '' });
    setIsModalOpen(true);
  };

  // Submit Form Sửa
  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await adminApi.updateUserInfo(editingUser.id, formData);
      setIsModalOpen(false);
      fetchUsers(keyword); // Tải lại danh sách
    } catch (error) {
      alert(error.message || 'Có lỗi xảy ra khi cập nhật');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Người dùng</h1>
          <p className="text-sm text-gray-500 mt-1">Quản lý quyền truy cập và trạng thái tài khoản.</p>
        </div>
        
        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm tên hoặc email..." 
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-ink-900"
            />
          </div>
          <button type="submit" className="bg-ink-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-black transition">Tìm</button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-4 font-semibold w-16">ID</th>
              <th className="p-4 font-semibold">Khách hàng</th>
              <th className="p-4 font-semibold">Liên hệ</th>
              <th className="p-4 font-semibold">Ngày tham gia</th>
              <th className="p-4 font-semibold">Phân quyền</th>
              <th className="p-4 font-semibold">Trạng thái</th>
              <th className="p-4 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="7" className="p-8 text-center text-gray-500">Đang tải...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan="7" className="p-8 text-center text-gray-500">Không tìm thấy người dùng nào.</td></tr>
            ) : (
              users.map((u) => {
                const isMe = currentUser?.id === u.id;

                return (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-gray-600 font-medium">#{u.id}</td>
                    <td className="p-4">
                      <p className="font-bold text-gray-900">{u.name} {isMe && <span className="text-xs text-blue-500">(Bạn)</span>}</p>
                    </td>
                    <td className="p-4 text-sm">
                      <p className="text-gray-900">{u.email}</p>
                      <p className="text-gray-500">{u.phone || 'Chưa có SĐT'}</p>
                    </td>
                    <td className="p-4 text-sm text-gray-600">{u.created_at}</td>
                    <td className="p-4">
                      <select 
                        value={u.role}
                        onChange={(e) => handleChangeRole(u, e.target.value)}
                        disabled={isMe}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold outline-none border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${u.role === 'admin' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-gray-100 text-gray-700 border-gray-200'}`}
                      >
                        <option value="customer">Khách hàng</option>
                        <option value="admin">Quản trị viên</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {u.status === 'active' ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td className="p-4 flex justify-end gap-2">
                      {/* Nút Sửa */}
                      <button 
                        onClick={() => handleEditClick(u)} 
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Sửa thông tin"
                      >
                        <Edit size={18} />
                      </button>

                      {/* Nút Khóa/Mở khóa */}
                      <button 
                        onClick={() => handleToggleStatus(u)} 
                        disabled={isMe}
                        className={`p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${u.status === 'active' ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}
                        title={u.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                      >
                        {u.status === 'active' ? <Lock size={18} /> : <Unlock size={18} />}
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL SỬA THÔNG TIN */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h2 className="text-lg font-bold">Sửa thông tin người dùng</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmitEdit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên *</label>
                <input 
                  type="text" required 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input 
                  type="email" required 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                <input 
                  type="text" 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})} 
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none" 
                />
              </div>
              
              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition">Hủy</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-ink-900 text-white rounded-lg font-medium hover:bg-black transition disabled:opacity-50">
                  {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}