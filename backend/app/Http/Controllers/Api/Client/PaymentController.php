<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    use ApiResponse;

    // ==========================================
    // 1. XỬ LÝ MOMO
    // ==========================================
    public function createMomoPayment(Request $request)
    {
        $request->validate(['order_id' => 'required|exists:orders,id']);
        $order = Order::findOrFail($request->order_id);
        $ma_kh = $request->user()->id;

        $endpoint = "https://test-payment.momo.vn/v2/gateway/api/create";
        $partnerCode = "MOMONPMB20210629";
        $accessKey = "Q2XhhSdgpKUlQ4Ky";
        $secretKey = "k6B53GQKSjktZGJBK2MyrDa7w9S6RyCf";

        $orderInfo = "Thanh_toan_don_hang";
        $amount = (string) $order->total;
        $orderId = time() . "_KH" . $ma_kh; // Lưu ý: Mã này dùng để đối soát
        $redirectUrl = "http://localhost:5173/xac-nhan-momo"; // Đưa về Frontend localhost
        $ipnUrl = "http://127.0.0.1:8000/api/v1/payment/momo/ipn"; // Đưa về Backend
        $requestId = time() . "";
        $requestType = "captureWallet";
        $extraData = "";

        $rawHash = "accessKey=" . $accessKey . "&amount=" . $amount . 
                   "&extraData=" . $extraData . "&ipnUrl=" . $ipnUrl . 
                   "&orderId=" . $orderId . "&orderInfo=" . $orderInfo . 
                   "&partnerCode=" . $partnerCode . "&redirectUrl=" . $redirectUrl . 
                   "&requestId=" . $requestId . "&requestType=" . $requestType;
                   
        $signature = hash_hmac("sha256", $rawHash, $secretKey);

        $data = [
            'partnerCode' => $partnerCode,
            'partnerName' => "MonoThreads",
            'storeId' => "MonoStore",
            'requestId' => $requestId,
            'amount' => $amount,
            'orderId' => $orderId,
            'orderInfo' => $orderInfo,
            'redirectUrl' => $redirectUrl,
            'ipnUrl' => $ipnUrl,
            'lang' => 'vi',
            'extraData' => $extraData,
            'requestType' => $requestType,
            'signature' => $signature
        ];

        // Tắt verify SSL vì đôi khi localhost bị lỗi chứng chỉ
        $response = Http::withOptions(['verify' => false])->post($endpoint, $data);
        
        if (isset($response['payUrl'])) {
            return $this->success(['payUrl' => $response['payUrl']], 'Tạo link thanh toán MoMo thành công');
        }
        
        Log::error('MoMo Error: ', $response->json() ?? []);
        return $this->error('Lỗi tạo thanh toán MoMo: ' . ($response['message'] ?? 'Unknown'), null, 500);
    }

    // Nhận IPN từ MoMo
    public function momoIpn(Request $request)
    {
        $data = $request->all();
        Log::info('MoMo IPN Payload:', $data);

        $secretKey = "k6B53GQKSjktZGJBK2MyrDa7w9S6RyCf";
        $accessKey = "Q2XhhSdgpKUlQ4Ky";

        $rawHash = "accessKey=" . $accessKey . "&amount=" . ($data['amount'] ?? '') . 
                   "&extraData=" . ($data['extraData'] ?? '') . "&message=" . ($data['message'] ?? '') . 
                   "&orderId=" . ($data['orderId'] ?? '') . "&orderInfo=" . ($data['orderInfo'] ?? '') . 
                   "&orderType=" . ($data['orderType'] ?? '') . "&partnerCode=" . ($data['partnerCode'] ?? '') . 
                   "&payType=" . ($data['payType'] ?? '') . "&requestId=" . ($data['requestId'] ?? '') . 
                   "&responseTime=" . ($data['responseTime'] ?? '') . "&resultCode=" . ($data['resultCode'] ?? '') . 
                   "&transId=" . ($data['transId'] ?? '');

        $signature = hash_hmac("sha256", $rawHash, $secretKey);

        if ($signature === ($data['signature'] ?? '')) {
            if ($data['resultCode'] == 0) {
                // Lấy user_id từ orderId: time()_KHuser_id
                $parts = explode('_KH', $data['orderId']);
                $ma_kh = end($parts);
                
                // Cập nhật đơn hàng mới nhất đang chờ của user này
                $order = Order::where('user_id', $ma_kh)
                              ->where('payment_method', 'momo')
                              ->where('payment_status', 'unpaid')
                              ->latest()
                              ->first();
                
                if ($order) {
                    $order->update(['payment_status' => 'paid', 'status' => 'confirmed']);
                }
            }
        }

        return response()->noContent(); // MoMo yêu cầu trả về 204
    }

    // ==========================================
    // 2. XỬ LÝ SEPAY (VIETQR)
    // ==========================================
    
    // Tạo mã QR
    public function createSepayQR(Request $request)
    {
        $request->validate(['order_id' => 'required|exists:orders,id']);
        $order = Order::findOrFail($request->order_id);

        $bank_id = 'Vietcombank'; // Thay bằng ngân hàng của bạn
        $account_no = 'SBSEPAYTNXFE3MWHRN5'; // Thay STK của bạn
        $account_name = 'NGUYEN HOANG LOI'; // Thay tên của bạn
        
        // Nội dung chuyển khoản chính là mã đơn hàng (VD: ORD-ABC123)
        $description = $order->order_code; 
        $amount = $order->total;

        $qr_url = "https://img.vietqr.io/image/{$bank_id}-{$account_no}-compact2.png?amount={$amount}&addInfo=" . urlencode($description) . "&accountName=" . urlencode($account_name);

        return $this->success([
            'qr_url' => $qr_url,
            'amount' => $amount,
            'description' => $description
        ], 'Lấy mã QR thành công');
    }

    // Webhook nhận dữ liệu từ SePay
    public function sepayWebhook(Request $request)
    {
        // 1. Xác thực API Key
        // $authHeader = $request->header('Authorization');
        // $apiKey = '6VEJ9V7COHXDD4ATBEGIIPW7FUNUUAXNSQLTKGPRZZZ0G58RDUSFF5ZHBXBNQ2WC';
        
        // if ($authHeader !== 'Apikey ' . $apiKey) {
        //     return response()->json(['success' => false, 'message' => 'Unauthorized'], 401);
        // }

        $data = $request->all();
        
        // 2. Chỉ xử lý khi tiền vào
        if (isset($data['transferType']) && $data['transferType'] === 'in') {
            $content = $data['content']; // Nội dung CK, VD: "ORD-ABC123"
            
            // 3. Tìm đơn hàng có mã nằm trong nội dung chuyển khoản
            $order = Order::where('order_code', 'like', '%' . $content . '%')
                          ->where('payment_status', 'unpaid')
                          ->first();
            
            if ($order) {
                $order->update([
                    'payment_status' => 'paid',
                    'status' => 'confirmed'
                ]);
            }
        }

        return response()->json(['success' => true]);
    }
}