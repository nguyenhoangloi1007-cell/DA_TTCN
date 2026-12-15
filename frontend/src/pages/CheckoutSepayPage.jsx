import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createSepayQR } from '../api/clientApi';
import { Loader2 } from 'lucide-react';

export default function CheckoutSepayPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQR = async () => {
      try {
        const res = await createSepayQR(id);
        setQrData(res.data);
      } catch (error) {
        alert('Lỗi lấy mã QR');
      } finally {
        setLoading(false);
      }
    };
    fetchQR();
  }, [id]);

  if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin mx-auto" /></div>;

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center border border-gray-100">
        <h2 className="text-xl font-bold mb-4">Chuyển khoản ngân hàng</h2>
        <p className="text-sm text-gray-500 mb-6">Quét mã QR bên dưới để thanh toán. Đơn hàng sẽ tự động xác nhận sau khi tiền vào tài khoản.</p>
        
        <img src={qrData.qr_url} alt="VietQR" className="w-full max-w-[250px] mx-auto rounded-xl shadow-sm border mb-6" />
        
        <div className="bg-gray-50 p-4 rounded-lg mb-6 text-left text-sm">
          <p className="mb-2"><strong>Nội dung CK:</strong> <span className="text-red-600 font-bold">{qrData.description}</span></p>
          <p><strong>Số tiền:</strong> {new Intl.NumberFormat('vi-VN').format(qrData.amount)} ₫</p>
        </div>

        <button 
          onClick={() => navigate('/my-orders')} 
          className="w-full bg-ink-900 text-white py-3 rounded-lg font-bold hover:bg-black transition"
        >
          Tôi đã chuyển khoản xong
        </button>
        <p className="text-xs text-gray-400 mt-4">
          * Hệ thống sẽ tự động cập nhật trạng thái sau khi nhận được tiền từ ngân hàng (thường mất 10-30 giây).
        </p>
      </div>
    </div>
  );
}