import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/adminApi';

export default function AdminProductPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getProducts();
      setProducts(res.data.data); // Laravel paginate trả về data
    } catch (error) {
      console.error("Lỗi lấy sản phẩm", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      try {
        await adminApi.deleteProduct(id);
        fetchProducts();
      } catch (error) {
        alert(error.message || 'Xóa thất bại');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Sản phẩm</h1>
        <Link to="/admin/products/create" className="bg-ink-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-black transition font-medium shadow-sm">
          <Plus size={18} /> Thêm Sản phẩm
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-4 font-semibold w-16">ID</th>
              <th className="p-4 font-semibold">Hình ảnh</th>
              <th className="p-4 font-semibold">Tên Sản phẩm</th>
              <th className="p-4 font-semibold">Danh mục</th>
              <th className="p-4 font-semibold">Giá gốc</th>
              <th className="p-4 font-semibold">Trạng thái</th>
              <th className="p-4 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="7" className="p-8 text-center text-gray-500">Đang tải...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan="7" className="p-8 text-center text-gray-500">Chưa có sản phẩm nào.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-gray-600 font-medium">#{p.id}</td>
                  <td className="p-4">
                    <img src={p.images?.[0]?.image_url || 'https://via.placeholder.com/50'} alt={p.name} className="w-12 h-12 rounded object-cover border" />
                  </td>
                  <td className="p-4 font-bold text-gray-900">{p.name}</td>
                  <td className="p-4 text-gray-600 text-sm">{p.category?.name}</td>
<td className="p-4 font-bold text-red-600">
  {new Intl.NumberFormat('vi-VN').format(p.variants?.[0]?.price || 0)} ₫
</td>                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {p.status === 'active' ? 'Đang bán' : 'Bản nháp'}
                    </span>
                  </td>
                  <td className="p-4 flex justify-end gap-2">
                    <Link to={`/admin/products/edit/${p.id}`} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Edit size={18} />
                    </Link>
                    <button onClick={() => handleDelete(p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}