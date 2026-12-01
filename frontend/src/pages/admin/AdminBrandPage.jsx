import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { adminApi } from '../../api/adminApi';

export default function AdminBrandPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State cho Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', status: 'active' });

  // Lấy dữ liệu
  const fetchBrands = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getBrands();
      setBrands(res.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách thương hiệu", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  // Mở modal Thêm
  const handleAdd = () => {
    setEditingBrand(null);
    setFormData({ name: '', description: '', status: 'active' });
    setIsModalOpen(true);
  };

  // Mở modal Sửa
  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({ name: brand.name, description: brand.description || '', status: brand.status });
    setIsModalOpen(true);
  };

  // Xử lý Xóa
  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa thương hiệu này?')) {
      try {
        await adminApi.deleteBrand(id);
        fetchBrands(); // Tải lại danh sách
      } catch (error) {
        alert(error.message || 'Xóa thất bại');
      }
    }
  };

  // Xử lý Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBrand) {
        await adminApi.updateBrand(editingBrand.id, formData);
      } else {
        await adminApi.createBrand(formData);
      }
      setIsModalOpen(false);
      fetchBrands(); // Tải lại danh sách
    } catch (error) {
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Thương hiệu</h1>
        <button onClick={handleAdd} className="bg-ink-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-black transition font-medium shadow-sm">
          <Plus size={18} /> Thêm Thương hiệu
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-4 font-semibold w-16">ID</th>
              <th className="p-4 font-semibold">Tên Thương hiệu</th>
              <th className="p-4 font-semibold">Đường dẫn (Slug)</th>
              <th className="p-4 font-semibold">Trạng thái</th>
              <th className="p-4 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">Đang tải dữ liệu...</td></tr>
            ) : brands.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">Chưa có thương hiệu nào.</td></tr>
            ) : (
              brands.map((brand) => (
                <tr key={brand.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-gray-600 font-medium">#{brand.id}</td>
                  <td className="p-4 font-bold text-gray-900">{brand.name}</td>
                  <td className="p-4 text-gray-500 text-sm">{brand.slug}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${brand.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {brand.status === 'active' ? 'Hoạt động' : 'Đã ẩn'}
                    </span>
                  </td>
                  <td className="p-4 flex justify-end gap-2">
                    <button onClick={() => handleEdit(brand)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Sửa">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDelete(brand.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Xóa">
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
              <h2 className="text-lg font-bold">{editingBrand ? 'Cập nhật Thương hiệu' : 'Thêm Thương hiệu mới'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên thương hiệu *</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 focus:border-ink-900 outline-none" placeholder="VD: Nike, Adidas..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 focus:border-ink-900 outline-none h-24 resize-none" placeholder="Giới thiệu về thương hiệu..."></textarea>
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