import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';
import { adminApi } from '../../api/adminApi';

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [dropdowns, setDropdowns] = useState({ sizes: [], colors: [], categories: [], brands: [] });
  
  // State Form
  const [formData, setFormData] = useState({
    name: '', category_id: '', brand_id: '', description: '', status: 'active',
    images: [{ url: '', color_id: '' }], // Mảng ảnh theo màu
    discount_percent: '', discount_start: '', discount_end: ''
  });
  
  // State Biến thể
  const [variants, setVariants] = useState([
    { size_id: '', color_id: '', sku: '', price: '', stock_quantity: '' }
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const dropRes = await adminApi.getDropdownData();
        setDropdowns({
          sizes: dropRes?.sizes || [],
          colors: dropRes?.colors || [],
          categories: dropRes?.categories || [],
          brands: dropRes?.brands || [],
        });

                if (isEdit) {
          const prodRes = await adminApi.getProductDetail(id);
          const p = prodRes.data;
          const formatDateTime = (dateString) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
            return date.toISOString().slice(0, 16);
          };
          
          setFormData({
            name: p.name || '', 
            category_id: p.category_id || '', 
            brand_id: p.brand_id || '', 
            description: p.description || '', 
            status: p.status || 'active', 
            images: p.images?.length > 0 
              ? p.images.map(img => ({ url: img.image_url, color_id: img.color_id || '' })) 
              : [{ url: '', color_id: '' }],
            discount_percent: p.discounts?.[0]?.discount_percent || '',
            discount_start: formatDateTime(p.discounts?.[0]?.start_date),
            discount_end: formatDateTime(p.discounts?.[0]?.end_date)
          });
          
          setVariants(p.variants?.length > 0 ? p.variants.map(v => ({
            size_id: v.size_id, 
            color_id: v.color_id, 
            sku: v.sku, 
            price: v.price, 
            stock_quantity: v.stock_quantity
          })) : [{ size_id: '', color_id: '', sku: '', price: '', stock_quantity: '' }]);
        }
      } catch (error) {
        console.error("Lỗi lấy dữ liệu", error);
      }
    };
    fetchData();
  }, [id, isEdit]);

  // ================= CÁC HÀM XỬ LÝ BIẾN THỂ =================
  const handleVariantChange = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;
    setVariants(newVariants);
  };

  // Hàm thêm biến thể (Đã bị thiếu trong code của bạn)
  const addVariant = () => {
    setVariants([...variants, { size_id: '', color_id: '', sku: '', price:'', stock_quantity: '' }]);
  };

  const removeVariant = (index) => {
    if (variants.length > 1) {
      setVariants(variants.filter((_, i) => i !== index));
    } else {
      alert("Phải có ít nhất 1 biến thể");
    }
  };

  // ================= CÁC HÀM XỬ LÝ ẢNH =================
  const handleImageChange = (index, field, value) => {
    const newImages = [...formData.images];
    newImages[index][field] = value;
    setFormData({ ...formData, images: newImages });
  };

  const addImage = () => {
    setFormData({ ...formData, images: [...formData.images, { url: '', color_id: '' }] });
  };

  const removeImage = (index) => {
    if (formData.images.length > 1) {
      setFormData({ ...formData, images: formData.images.filter((_, i) => i !== index) });
    }
  };

  // ================= SUBMIT FORM =================
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Lọc bỏ những ảnh chưa nhập URL
      const validImages = formData.images.filter(img => img.url.trim() !== '');
      const payload = { ...formData, images: validImages, variants };
      
      if (isEdit) {
        await adminApi.updateProduct(id, payload);
      } else {
        await adminApi.createProduct(payload);
      }
      navigate('/admin/products');
    } catch (error) {
      alert(error.message || 'Có lỗi xảy ra khi lưu sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/admin/products')} className="p-2 hover:bg-gray-200 rounded-full transition"><ArrowLeft size={20} /></button>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Cập nhật Sản phẩm' : 'Thêm Sản phẩm mới'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* PHẦN 1: THÔNG TIN CƠ BẢN */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-bold text-lg border-b pb-2 mb-4">1. Thông tin cơ bản</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tên sản phẩm *</label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none" />
            </div>
            
                        <div>
              <label className="block text-sm font-medium mb-1">Danh mục *</label>
              <select 
                required 
                value={formData.category_id} 
                onChange={e => setFormData({...formData, category_id: e.target.value})} 
                className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none bg-white"
              >
                <option value="">-- Chọn danh mục --</option>
                {/* Lặp qua các danh mục cha */}
                {dropdowns.categories.filter(c => !c.parent_id).map(parent => {
                  // Tìm các danh mục con của danh mục cha này
                  const children = dropdowns.categories.filter(c => c.parent_id === parent.id);
                  
                  if (children.length > 0) {
                    // Nếu có danh mục con -> Dùng optgroup để nhóm, không cho chọn cha
                    return (
                      <optgroup key={parent.id} label={parent.name}>
                        {children.map(child => (
                          <option key={child.id} value={child.id}>{child.name}</option>
                        ))}
                      </optgroup>
                    );
                  } else {
                    // Nếu danh mục cha không có con -> Cho phép chọn bình thường
                    return <option key={parent.id} value={parent.id}>{parent.name}</option>;
                  }
                })}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Thương hiệu</label>
              <select value={formData.brand_id} onChange={e => setFormData({...formData, brand_id: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none bg-white">
                <option value="">-- Không chọn --</option>
                {dropdowns.brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            
                


            <div>
              <label className="block text-sm font-medium mb-1">Trạng thái</label>
              <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-ink-900 outline-none bg-white">
                <option value="active">Đang bán</option>
                <option value="draft">Bản nháp</option>
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Mô tả sản phẩm</label>
              <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border rounded-lg px-4 py-2 h-24 focus:ring-2 focus:ring-ink-900 outline-none"></textarea>
            </div>
          </div>

          {/* Quản lý danh sách ảnh */}
          <div className="md:col-span-2 border-t pt-4 mt-4">
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-bold text-gray-700">Danh sách ảnh (Gắn theo Màu sắc)</label>
              <button type="button" onClick={addImage} className="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1">
                <Plus size={14} /> Thêm ảnh
              </button>
            </div>
            
            {formData.images.map((img, index) => (
              <div key={index} className="flex gap-3 mb-2 items-center">
                <input 
                  type="text" placeholder="Nhập URL ảnh..." required
                  value={img.url} onChange={e => handleImageChange(index, 'url', e.target.value)}
                  className="flex-1 border rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-ink-900 outline-none" 
                />
                <select 
                  required value={img.color_id} onChange={e => handleImageChange(index, 'color_id', e.target.value)}
                  className="w-40 border rounded-lg px-2 py-2 text-sm bg-white"
                >
                  <option value="">-- Chọn màu --</option>
                  {dropdowns.colors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {formData.images.length > 1 && (
                  <button type="button" onClick={() => removeImage(index)} className="p-2 text-red-500 hover:bg-red-50 rounded">
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* PHẦN 2: BIẾN THỂ */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center border-b pb-2 mb-4">
            <h2 className="font-bold text-lg">2. Biến thể (Kích cỡ & Màu sắc)</h2>
            <button type="button" onClick={addVariant} className="text-sm text-blue-600 font-medium flex items-center gap-1 hover:underline">
              <Plus size={16} /> Thêm biến thể
            </button>
          </div>
          
          <div className="space-y-3">
            {variants.map((variant, index) => (
              <div key={index} className="flex flex-wrap md:flex-nowrap gap-3 items-end bg-gray-50 p-3 rounded-lg border">
                <div className="w-full md:w-1/5">
                  <label className="block text-xs font-medium mb-1">Kích cỡ</label>
                  <select required value={variant.size_id} onChange={e => handleVariantChange(index, 'size_id', e.target.value)} className="w-full border rounded px-2 py-1.5 text-sm bg-white">
                    <option value="">Chọn size</option>
                    {dropdowns.sizes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="w-full md:w-1/5">
                  <label className="block text-xs font-medium mb-1">Màu sắc</label>
                  <select required value={variant.color_id} onChange={e => handleVariantChange(index, 'color_id', e.target.value)} className="w-full border rounded px-2 py-1.5 text-sm bg-white">
                    <option value="">Chọn màu</option>
                    {dropdowns.colors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="w-full md:w-1/5">
                  <label className="block text-xs font-medium mb-1">Mã SKU *</label>
                  <input type="text" required value={variant.sku} onChange={e => handleVariantChange(index, 'sku', e.target.value)} className="w-full border rounded px-2 py-1.5 text-sm" placeholder="VD: AT-DEN-M" />
                </div>
                <div className="w-full md:w-1/5">
                  <label className="block text-xs font-medium mb-1">Giá bán</label>
                  <input type="number" required value={variant.price} onChange={e => handleVariantChange(index, 'price', e.target.value)} className="w-full border rounded px-2 py-1.5 text-sm" />
                </div>
                <div className="w-full md:w-1/5">
                  <label className="block text-xs font-medium mb-1">Tồn kho</label>
                  <input type="number" required value={variant.stock_quantity} onChange={e => handleVariantChange(index, 'stock_quantity', e.target.value)} className="w-full border rounded px-2 py-1.5 text-sm" />
                </div>
                <button type="button" onClick={() => removeVariant(index)} className="p-2 text-red-500 hover:bg-red-100 rounded"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>

        {/* PHẦN 3: FLASH SALE */}
        <div className="bg-orange-50 border border-orange-200 p-6 rounded-xl shadow-sm">
          <h2 className="font-bold text-lg text-orange-800 border-b border-orange-200 pb-2 mb-4">3. Cấu hình Flash Sale</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-orange-900 mb-1">Giảm giá (%)</label>
              <input type="number" min="0" max="100" value={formData.discount_percent} onChange={e => setFormData({...formData, discount_percent: e.target.value})} className="w-full border border-orange-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 outline-none" placeholder="VD: 20" />
            </div>
            <div>
              <label className="block text-sm font-medium text-orange-900 mb-1">Bắt đầu</label>
              <input type="datetime-local" value={formData.discount_start} onChange={e => setFormData({...formData, discount_start: e.target.value})} className="w-full border border-orange-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-orange-900 mb-1">Kết thúc</label>
              <input type="datetime-local" value={formData.discount_end} onChange={e => setFormData({...formData, discount_end: e.target.value})} className="w-full border border-orange-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
          </div>
          <p className="text-xs text-orange-700 mt-2">* Bỏ trống ô % nếu sản phẩm không chạy Flash Sale.</p>
        </div>

        <div className="flex justify-end gap-4">
          <button type="button" onClick={() => navigate('/admin/products')} className="px-6 py-2.5 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition">Hủy</button>
          <button type="submit" disabled={loading} className="px-6 py-2.5 bg-ink-900 text-white rounded-lg font-medium flex items-center gap-2 hover:bg-black transition disabled:opacity-50">
            <Save size={18} /> {loading ? 'Đang lưu...' : 'Lưu Sản phẩm'}
          </button>
        </div>
      </form>
    </div>
  );
}