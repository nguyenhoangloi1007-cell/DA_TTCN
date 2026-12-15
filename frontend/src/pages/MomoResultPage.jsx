import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';

export default function MomoResultPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const resultCode = searchParams.get('resultCode');

  // Vì IPN (server-to-server) đã tự động cập nhật DB rồi, 
  // Frontend chỉ cần hiển thị giao diện dựa trên resultCode
  useEffect(() => {
    // Bạn có thể gọi API load lại lịch sử đơn hàng ở đây nếu muốn
  }, []);

  return (
    <div className="text-center py-20">
      {resultCode === '0' ? (
        <>
          <CheckCircle2 className="mx-auto text-green-500 mb-4" size={64} />
          <h1 className="text-2xl font-bold mb-2">Thanh toán MoMo thành công!</h1>
          <p className="text-gray-500 mb-6">Đơn hàng của bạn đang được xử lý.</p>
        </>
      ) : (
        <>
          <XCircle className="mx-auto text-red-500 mb-4" size={64} />
          <h1 className="text-2xl font-bold mb-2">Thanh toán thất bại hoặc đã hủy</h1>
          <p className="text-gray-500 mb-6">Vui lòng thử lại hoặc chọn phương thức khác.</p>
        </>
      )}
      <button onClick={() => navigate('/my-orders')} className="bg-ink-900 text-white px-6 py-2 rounded-lg mt-4">
        Xem đơn hàng của tôi
      </button>
    </div>
  );
}