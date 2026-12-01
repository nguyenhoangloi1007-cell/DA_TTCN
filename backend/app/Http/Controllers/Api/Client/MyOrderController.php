<?php

namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MyOrderController extends Controller
{
    use ApiResponse;

    // 1. Lấy danh sách đơn hàng của khách đang đăng nhập
    public function index(Request $request)
    {
        $orders = Order::where('user_id', $request->user()->id)
            ->with(['items'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);
            
        return $this->success($orders, 'Lấy danh sách đơn hàng thành công');
    }

    // 2. Xem chi tiết một đơn hàng
    public function show(Request $request, $id)
    {
        $order = Order::with(['items'])
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);
            
        return $this->success($order, 'Lấy chi tiết đơn hàng thành công');
    }

    // 3. Khách hàng tự hủy đơn (Chỉ khi status = pending)
    public function cancel(Request $request, $id)
    {
        $order = Order::with(['items'])
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        // Kiểm tra điều kiện: Bắt buộc phải là 'pending'
        if ($order->status !== 'pending') {
            return $this->error('Không thể hủy đơn hàng vì đang ở trạng thái: ' . $order->status, null, 400);
        }

        try {
            DB::beginTransaction();

            // Cập nhật trạng thái
            $order->update([
                'status' => 'cancelled',
                'cancelled_at' => now(),
                'cancelled_reason' => 'Khách hàng tự hủy đơn'
            ]);

            // Hoàn lại số lượng vào kho
            foreach ($order->items as $item) {
                if ($item->variant_id) {
                    ProductVariant::where('id', $item->variant_id)
                        ->increment('stock_quantity', $item->quantity);
                }
            }

            DB::commit();
            return $this->success(null, 'Hủy đơn hàng thành công');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Lỗi hủy đơn: ' . $e->getMessage());
            return $this->error('Lỗi khi hủy đơn hàng: ' . $e->getMessage(), null, 500);
        }
    }
}