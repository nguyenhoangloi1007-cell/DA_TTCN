import { useState, useEffect } from 'react';
import { Check, X, Trash2, Star, Loader2, Search } from 'lucide-react';
import { adminApi } from '../../api/adminApi';

export default function AdminReviewPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State cho bộ lọc
  const [keyword, setKeyword] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');

  const fetchReviews = async () => {
    try {
      setLoading(true);
      // Truyền tham số lọc lên API
      const res = await adminApi.getReviews({ 
        keyword: keyword, 
        rating: ratingFilter 
      });
      setReviews(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [ratingFilter]); // Tự động load lại khi đổi số sao

  const handleSearch = (e) => {
    e.preventDefault();
    fetchReviews();
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await adminApi.updateReviewStatus(id, status);
      fetchReviews();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa đánh giá này?')) {
      try {
        await adminApi.deleteReview(id);
        fetchReviews();
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const statusMap = {
    pending: { label: 'Chờ duyệt', color: 'bg-white-100 text-black-700' },
    approved: { label: 'Đã duyệt', color: 'bg-white-100 text-black-700' },
    rejected: { label: 'Từ chối', color: 'bg-white-100 text-black-700' },
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header & Bộ Lọc */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Đánh giá</h1>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
          {/* Lọc theo Số Sao */}
          <select 
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-ink-900 bg-white cursor-pointer"
          >
            <option value="">Tất cả </option>
            <option value="5">5 Sao</option>
            <option value="4">4 Sao</option>
            <option value="3">3 Sao</option>
            <option value="2">2 Sao</option>
            <option value="1">1 Sao</option>
          </select>

          {/* Tìm kiếm theo Tên */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white-400" size={18} />
              <input 
                type="text" 
                placeholder="Tên khách hàng, sản phẩm..." 
                value={keyword} 
                onChange={(e) => setKeyword(e.target.value)}
                className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-ink-900 w-full sm:w-72 bg-white"
              />
            </div>
            <button type="submit" className="bg-ink-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-black transition">
              Tìm
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-4 font-semibold">Khách hàng</th>
              <th className="p-4 font-semibold">Sản phẩm</th>
              <th className="p-4 font-semibold">Đánh giá</th>
              <th className="p-4 font-semibold w-1/3">Nội dung</th>
              <th className="p-4 font-semibold">Trạng thái</th>
              <th className="p-4 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="6" className="p-8 text-center text-gray-500"><Loader2 className="animate-spin inline-block mr-2" /> Đang tải...</td></tr>
            ) : reviews.length === 0 ? (
              <tr><td colSpan="6" className="p-8 text-center text-gray-500">Không tìm thấy đánh giá nào.</td></tr>
            ) : (
              reviews.map(review => (
                <tr key={review.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <p className=" text-gray-900">{review.user?.name}</p>
                    <p className="text-xs text-gray-500">{review.user?.email}</p>
                  </td>
                  <td className="p-4 text-sm font-medium">{review.product?.name}</td>
                  <td className="p-4">
                    <div className="flex text-yellow-500">
                      {[1,2,3,4,5].map(star => (
                        <Star key={star} size={14} className={star <= review.rating ? "fill-yellow-500" : "text-gray-300"} />
                      ))}
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-700">{review.content}</td>
                  <td className="p-4">
                    <span className={`px- py-1 rounded-full text-sm  ${statusMap[review.status]?.color}`}>
                      {statusMap[review.status]?.label}
                    </span>
                  </td>
                  <td className="p-4 flex justify-end gap-2">
                    {review.status !== 'approved' && (
                      <button onClick={() => handleUpdateStatus(review.id, 'approved')} className="p-2 text-black-600  rounded-lg" title="Duyệt">
                        Duyệt
                      </button>
                    )}
                    {review.status !== 'rejected' && (
                      <button onClick={() => handleUpdateStatus(review.id, 'rejected')} className="p-2 text-black-100  rounded-lg" title="Từ chối">
                        Từ chối
                      </button>
                    )}
                    <button onClick={() => handleDelete(review.id)} className="p-2 text-BLACK-600 rounded-lg" title="Xóa">
                      Xóa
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