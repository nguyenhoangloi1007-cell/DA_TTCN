import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { adminApi } from '../../api/adminApi';

export default function AdminCategoryPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', parent_id: '', description: '', status: 'active' });

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getCategories();
      setCategories(res.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách danh mục", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = () => {
    setEditingCategory(null);
    setFormData({ name: '', parent_id: '', description: '', status: 'active' });
    setIsModalOpen(true);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({ 
      name: category.name, 
      parent_id: category.parent_id || '', 
      description: category.description || '', 
      status: category.status 
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa danh mục này? Các sản phẩm thuộc danh mục này sẽ bị ảnh hưởng.')) {
      try {
        await adminApi.deleteCategory(id);
        fetchCategories();
      } catch (error) {
        alert(error.message || 'Xóa thất bại');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, parent_id: formData.parent_id || null };
      if (editingCategory) {
        await adminApi.updateCategory(editingCategory.id, payload);
      } else {
        await adminApi.createCategory(payload);
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (error) {
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Danh mục</h1>
        <button onClick={handleAdd} className="bg-ink-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-black transition font-medium shadow-sm">
          <Plus size={18} /> Thêm Danh mục
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-4 font-semibold w-16">ID</th>
              <th className="p-4 font-semibold">Tên Danh mục</th>
              <th className="p-4 font-semibold">Danh mục cha</th>
              <th className="p-4 font-semibold">Trạng thái</th>
              <th className="p-4 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">Đang tải dữ liệu...</td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">Chưa có danh mục nào.</td></tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-gray-600 font-medium">#{cat.id}</td>
                  <td className="p-4 font-bold text-gray-900">{cat.name}</td>
                  <td className="p-4 text-gray-500 text-sm">{cat.parent ? cat.parent.name : '---'}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${cat.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {cat.status === 'active' ? 'Hoạt động' : 'Đã ẩn'}
                    </span>
                  </td>
                  <td className="p-4 flex justify-end gap-2">
                    <button onClick={() => handleEdit(cat)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Sửa">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDelete(cat.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Xóa">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL THÊM/SỬA */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h2 className="text-lg font-bold">{editingCategory ? 'Cập nhật Danh mục' : 'Thêm Danh mục mới'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên danh mục *</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 focus:border-ink-900 outline-none" placeholder="VD: Áo Nam..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Danh mục cha (Nếu có)</label>
                <select value={formData.parent_id} onChange={e => setFormData({...formData, parent_id: e.target.value})} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 focus:border-ink-900 outline-none bg-white">
                  <option value="">--- Là danh mục gốc ---</option>
                  {categories.filter(c => c.id !== editingCategory?.id).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 focus:border-ink-900 outline-none bg-white">
                  <option value="active">Hoạt động</option>
                  <option value="inactive">Tạm ẩn</option>
                </select>
              </div>
              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition">Hủy</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-ink-900 text-white rounded-lg font-medium hover:bg-black transition">Lưu lại</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}