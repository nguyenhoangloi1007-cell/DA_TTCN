import { useState, useEffect } from 'react';
import { Check, X, Trash2, Star, Loader2 } from 'lucide-react';
import { adminApi } from '../../api/adminApi'; // SỬA Ở ĐÂY

export default function AdminReviewPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getReviews(); // SỬA Ở ĐÂY
      setReviews(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await adminApi.updateReviewStatus(id, status); // SỬA Ở ĐÂY
      fetchReviews();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa đánh giá này?')) {
      try {
        await adminApi.deleteReview(id); // SỬA Ở ĐÂY
        fetchReviews();
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const statusMap = {
    pending: { label: 'Chờ duyệt', color: 'bg-yellow-100 text-yellow-700' },
    approved: { label: 'Đã duyệt', color: 'bg-green-100 text-green-700' },
    rejected: { label: 'Từ chối', color: 'bg-red-100 text-red-700' },
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Quản lý Đánh giá</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-4 font-semibold">Khách hàng</th>
              <th className="p-4 font-semibold">Sản phẩm</th>
              <th className="p-4 font-semibold">Số sao</th>
              <th className="p-4 font-semibold w-1/3">Nội dung</th>
              <th className="p-4 font-semibold">Trạng thái</th>
              <th className="p-4 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="6" className="p-8 text-center text-gray-500"><Loader2 className="animate-spin inline-block" /></td></tr>
            ) : reviews.length === 0 ? (
              <tr><td colSpan="6" className="p-8 text-center text-gray-500">Chưa có đánh giá nào.</td></tr>
            ) : (
              reviews.map(review => (
                <tr key={review.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <p className="font-bold text-gray-900">{review.user?.name}</p>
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
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusMap[review.status]?.color}`}>
                      {statusMap[review.status]?.label}
                    </span>
                  </td>
                  <td className="p-4 flex justify-end gap-2">
                    {review.status !== 'approved' && (
                      <button onClick={() => handleUpdateStatus(review.id, 'approved')} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Duyệt">
                        <Check size={18} />
                      </button>
                    )}
                    {review.status !== 'rejected' && (
                      <button onClick={() => handleUpdateStatus(review.id, 'rejected')} className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg" title="Từ chối">
                        <X size={18} />
                      </button>
                    )}
                    <button onClick={() => handleDelete(review.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Xóa">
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