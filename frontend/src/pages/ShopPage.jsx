import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, ChevronDown, X, Loader2 } from 'lucide-react';
import { getShopProducts, getShopFilters } from '../api/clientApi';
import ProductCard from '../components/product/ProductCard';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filtersData, setFiltersData] = useState({ categories: [], brands: [], colors: [], sizes: [] });
  const [loading, setLoading] = useState(true);

  // Lấy các tham số từ URL
  const keyword = searchParams.get('keyword') || '';
  const categoryId = searchParams.get('category_id') || '';
  const selectedBrands = searchParams.getAll('brands[]');
  const sort = searchParams.get('sort') || 'newest';
  const page = searchParams.get('page') || 1;

  // 1. Tải bộ lọc 1 lần duy nhất
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const res = await getShopFilters();
        setFiltersData(res.data);
      } catch (error) {
        console.error("Lỗi lấy bộ lọc", error);
      }
    };
    fetchFilters();
  }, []);

  // 2. Tải sản phẩm mỗi khi URL thay đổi
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params = {
          keyword,
          category_id: categoryId,
          sort,
          page,
          brands: selectedBrands,
          min_price: searchParams.get('min_price') || '', 
          max_price: searchParams.get('max_price') || '',
        };
        const res = await getShopProducts(params);
        setProducts(res.data.data);
        setPagination({
          current_page: res.data.current_page,
          last_page: res.data.last_page,
          total: res.data.total,
        });
      } catch (error) {
        console.error("Lỗi lấy sản phẩm", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [keyword, categoryId, selectedBrands.join(','), sort, page,searchParams.get('min_price'), 
    searchParams.get('max_price')]);

  // Cập nhật URL khi chọn bộ lọc
  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    
    if (key === 'brands[]') {
      const currentBrands = newParams.getAll('brands[]');
      if (currentBrands.includes(value)) {
        newParams.delete('brands[]');
        currentBrands.filter(b => b !== value).forEach(b => newParams.append('brands[]', b));
      } else {
        newParams.append('brands[]', value);
      }
    } else if (value === '') {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    newParams.set('page', '1'); // Reset về trang 1 khi đổi bộ lọc
    setSearchParams(newParams);
  };
    const handlePriceFilter = (min, max) => {
    const newParams = new URLSearchParams(searchParams);
    
    if (min !== '') newParams.set('min_price', min);
    else newParams.delete('min_price');

    if (max !== '') newParams.set('max_price', max);
    else newParams.delete('max_price');

    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', newPage);
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full lg:w-[85%] mx-auto px-4 md:px-0 py-10 flex flex-col md:flex-row gap-8">
      
      {/* SIDEBAR: BỘ LỌC */}
      <div className="w-full md:w-1/4 shrink-0">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm sticky top-24">
          <h2 className="font-extrabold uppercase mb-4 flex items-center gap-2 border-b pb-3">
            <Filter size={18} /> Bộ lọc tìm kiếm
          </h2>

          {/* Lọc Danh mục */}
          <div className="mb-6">
            <h3 className="font-bold text-sm mb-2 uppercase">Danh mục</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <button onClick={() => handleFilterChange('category_id', '')} className={`hover:text-ink-900 ${!categoryId ? 'font-bold text-ink-900' : ''}`}>
                  Tất cả sản phẩm
                </button>
              </li>
              {filtersData.categories.map(cat => (
                <li key={cat.id}>
                  <button onClick={() => handleFilterChange('category_id', cat.id)} className={`hover:text-ink-900 ${categoryId == cat.id ? 'font-bold text-ink-900' : ''}`}>
                    {cat.name}
                  </button>
                  {cat.children?.length > 0 && (
                    <ul className="pl-4 mt-1 space-y-1 text-gray-500">
                      {cat.children.map(child => (
                        <li key={child.id}>
                          <button onClick={() => handleFilterChange('category_id', child.id)} className={`hover:text-ink-900 ${categoryId == child.id ? 'font-bold text-ink-900' : ''}`}>
                            - {child.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Lọc Thương hiệu */}
          <div className="mb-6 border-t pt-4">
            <h3 className="font-bold text-sm mb-2 uppercase">Thương hiệu</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              {filtersData.brands.map(brand => (
                <li key={brand.id}>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-ink-900">
                    <input 
                      type="checkbox" 
                      checked={selectedBrands.includes(brand.id.toString())}
                      onChange={() => handleFilterChange('brands[]', brand.id.toString())}
                      className="w-4 h-4 accent-black rounded"
                    />
                    {brand.name}
                  </label>
                </li>
              ))}
            </ul>
          </div>

          {/* Lọc Khoảng giá (Rút gọn) */}
                    {/* Lọc Khoảng giá */}
          <div className="border-t pt-4">
            <h3 className="font-bold text-sm mb-2 uppercase">Khoảng giá</h3>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => handlePriceFilter('', '')} 
                className={`text-left text-sm hover:text-ink-900 ${(!searchParams.get('min_price') && !searchParams.get('max_price')) ? 'font-bold text-ink-900' : 'text-gray-600'}`}
              >
                Tất cả mức giá
              </button>
              <button 
                onClick={() => handlePriceFilter('0', '200000')} 
                className={`text-left text-sm hover:text-ink-900 ${(searchParams.get('min_price') === '0' && searchParams.get('max_price') === '200000') ? 'font-bold text-ink-900' : 'text-gray-600'}`}
              >
                Dưới 200.000đ
              </button>
              <button 
                onClick={() => handlePriceFilter('200000', '500000')} 
                className={`text-left text-sm hover:text-ink-900 ${(searchParams.get('min_price') === '200000' && searchParams.get('max_price') === '500000') ? 'font-bold text-ink-900' : 'text-gray-600'}`}
              >
                200.000đ - 500.000đ
              </button>
              <button 
                onClick={() => handlePriceFilter('500000', '')} 
                className={`text-left text-sm hover:text-ink-900 ${(searchParams.get('min_price') === '500000' && !searchParams.get('max_price')) ? 'font-bold text-ink-900' : 'text-gray-600'}`}
              >
                Trên 500.000đ
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT: DANH SÁCH SẢN PHẨM */}
      <div className="w-full md:w-3/4">
        
        {/* Thanh Top Bar: Tiêu đề & Sắp xếp */}
        <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-6 gap-4">
          <p className="text-sm font-medium text-gray-600">
            {keyword ? `Kết quả cho: "${keyword}"` : 'Tất cả sản phẩm'} 
            {pagination && <span className="ml-2 text-gray-400">({pagination.total} sản phẩm)</span>}
          </p>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Sắp xếp:</span>
            <select 
              value={sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-ink-900 bg-white cursor-pointer"
            >
              <option value="newest">Mới nhất</option>
              <option value="bestseller">Bán chạy nhất</option>
              <option value="price_asc">Giá thấp đến cao</option>
              <option value="price_desc">Giá cao đến thấp</option>
            </select>
          </div>
        </div>

        {/* Lưới Sản phẩm */}
        {loading ? (
          <div className="flex justify-center items-center h-64 bg-white rounded-xl border border-gray-100">
            <Loader2 className="animate-spin text-ink-900" size={32} />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-2">Không tìm thấy sản phẩm nào</h3>
            <p className="text-gray-500 mb-6">Vui lòng thử lại với bộ lọc hoặc từ khóa khác.</p>
            <button onClick={() => setSearchParams({})} className="bg-ink-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-black transition">Xóa tất cả bộ lọc</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Phân trang */}
        {pagination && pagination.last_page > 1 && (
          <div className="flex justify-center mt-10 gap-2">
            {pagination.current_page > 1 && (
              <button onClick={() => handlePageChange(pagination.current_page - 1)} className="px-4 py-2 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition text-sm font-medium">
                Trang trước
              </button>
            )}
            
            {/* Nút số trang (Rút gọn: Hiện 5 trang xung quanh trang hiện tại) */}
            {[...Array(pagination.last_page)].map((_, idx) => {
              const pageNum = idx + 1;
              if (
                pageNum === 1 || 
                pageNum === pagination.last_page || 
                (pageNum >= pagination.current_page - 1 && pageNum <= pagination.current_page + 1)
              ) {
                return (
                  <button 
                    key={pageNum} 
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 rounded-lg border text-sm font-medium transition ${pageNum === pagination.current_page ? 'bg-ink-900 text-white border-ink-900' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                  >
                    {pageNum}
                  </button>
                )
              } else if (
                pageNum === pagination.current_page - 2 || 
                pageNum === pagination.current_page + 2
              ) {
                return <span key={pageNum} className="px-2 flex items-end">...</span>
              }
              return null;
            })}

            {pagination.current_page < pagination.last_page && (
              <button onClick={() => handlePageChange(pagination.current_page + 1)} className="px-4 py-2 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition text-sm font-medium">
                Trang sau
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}