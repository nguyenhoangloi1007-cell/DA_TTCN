<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class OrderController extends Controller
{
    use ApiResponse;

    // 1 & 3 & 4. Lấy danh sách, Tìm kiếm, Lọc (Trạng thái + Ngày tháng)
    public function index(Request $request)
    {
        try {
            $query = Order::with(['items'])->orderBy('created_at', 'desc');

            // Tìm kiếm theo mã, tên, sđt
            if ($request->has('keyword') && $request->keyword != '') {
                $kw = trim($request->keyword);
                $query->where(function($q) use ($kw) {
                    $q->where('order_code', 'like', "%{$kw}%")
                      ->orWhere('recipient_name', 'like', "%{$kw}%")
                      ->orWhere('recipient_phone', 'like', "%{$kw}%");
                });
            }

            // Lọc theo trạng thái
            if ($request->has('status') && $request->status != '') {
                $query->where('status', $request->status);
            }

            // Lọc theo ngày (Từ ngày - Đến ngày)
            if ($request->has('date_from') && $request->date_from != '') {
                $query->whereDate('created_at', '>=', $request->date_from);
            }
            if ($request->has('date_to') && $request->date_to != '') {
                $query->whereDate('created_at', '<=', $request->date_to);
            }

            $orders = $query->paginate(10);

            return $this->success($orders, 'Lấy danh sách đơn hàng thành công');

        } catch (\Exception $e) {
            Log::error('Lỗi lấy danh sách đơn hàng: ' . $e->getMessage());
            return $this->error('Có lỗi xảy ra: ' . $e->getMessage(), null, 500);
        }
    }

    // 2. Xem chi tiết
    public function show($id)
    {
        $order = Order::with(['items', 'user'])->findOrFail($id);
        return $this->success($order, 'Lấy chi tiết đơn hàng thành công');
    }

    // 5. Chỉnh sửa thông tin giao hàng
    public function updateInfo(Request $request, $id)
    {
        $request->validate([
            'recipient_name' => 'required|string|max:255',
            'recipient_phone' => 'required|string|max:20',
            'shipping_province' => 'required|string',
            'shipping_district' => 'required|string',
            'shipping_ward' => 'required|string',
            'shipping_address_line' => 'required|string',
            'note' => 'nullable|string',
        ]);

        $order = Order::findOrFail($id);
        
        // Không cho sửa nếu đơn đã giao hoặc đã hủy
        if (in_array($order->status, ['delivered', 'cancelled'])) {
            return $this->error('Không thể sửa thông tin giao hàng của đơn đã giao hoặc đã hủy.', null, 400);
        }

        $order->update([
            'recipient_name' => $request->recipient_name,
            'recipient_phone' => $request->recipient_phone,
            'shipping_province' => $request->shipping_province,
            'shipping_district' => $request->shipping_district,
            'shipping_ward' => $request->shipping_ward,
            'shipping_address_line' => $request->shipping_address_line,
            'note' => $request->note,
        ]);

        return $this->success($order, 'Cập nhật thông tin giao hàng thành công');
    }

    // 6 & 7. Cập nhật trạng thái & Hủy đơn (Hoàn kho)
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,confirmed,shipping,delivered,cancelled',
            'reason' => 'nullable|string'
        ]);

        $order = Order::with('items')->findOrFail($id);

        if ($order->status === 'cancelled') {
            return $this->error('Đơn hàng đã bị hủy, không thể thay đổi trạng thái.', null, 400);
        }

        try {
            DB::beginTransaction();

            $oldStatus = $order->status;
            $newStatus = $request->status;

            // Nếu chuyển sang Hủy -> Hoàn kho
            if ($newStatus === 'cancelled' && $oldStatus !== 'cancelled') {
                foreach ($order->items as $item) {
                    if ($item->variant_id) {
                        ProductVariant::where('id', $item->variant_id)
                            ->increment('stock_quantity', $item->quantity);
                    }
                }
                $order->cancelled_at = now();
                $order->cancelled_reason = $request->reason ?? 'Admin hủy đơn';
            }

            $order->status = $newStatus;
            $order->save();

            DB::commit();
            return $this->success($order, 'Cập nhật trạng thái thành công');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Lỗi cập nhật trạng thái đơn: ' . $e->getMessage());
            return $this->error('Lỗi cập nhật trạng thái: ' . $e->getMessage(), null, 500);
        }
    }
}