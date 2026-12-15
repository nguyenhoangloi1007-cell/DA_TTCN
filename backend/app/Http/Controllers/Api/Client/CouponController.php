<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\Cart;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class CouponController extends Controller
{
    use ApiResponse;

    // Kiểm tra và áp dụng mã giảm giá
    public function apply(Request $request)
    {
        $request->validate(['code' => 'required|string']);

        $user = $request->user();
        $cart = Cart::where('user_id', $user->id)->first();

        if (!$cart || $cart->items()->count() === 0) {
            return $this->error('Giỏ hàng đang trống', null, 400);
        }

        // Tính tổng tiền hiện tại của giỏ hàng (tính cả Flash Sale nếu có)
        $subtotal = 0;
        foreach ($cart->items as $item) {
            $basePrice = $item->variant->price;
            $discount = $item->variant->product->active_discount;
            $finalPrice = $discount > 0 ? $basePrice * (100 - $discount) / 100 : $basePrice;
            $subtotal += $finalPrice * $item->quantity;
        }

        // Tìm mã giảm giá
        $coupon = Coupon::where('code', strtoupper(trim($request->code)))->first();

        if (!$coupon) {
            return $this->error('Mã giảm giá không tồn tại', null, 404);
        }

        // Kiểm tra điều kiện sử dụng (Hạn, lượt dùng, min order,...)
        // Hàm isValidFor đã được viết sẵn trong Model Coupon.php
        $check = $coupon->isValidFor($subtotal, $user->id);

        if (!$check['success']) {
            return $this->error($check['message'], null, 400);
        }

        // Trả về số tiền được giảm
        return $this->success([
            'code' => $coupon->code,
            'discount' => $check['discount'], // Số tiền giảm (float)
            'type' => $coupon->type,
            'value' => $coupon->value
        ], 'Áp dụng mã thành công');
    }
        // Lấy danh sách mã đang hoạt động (còn hạn, còn lượt, status=1)
    public function getActiveCoupons()
    {
        $now = now();
        $coupons = Coupon::where('status', 1)
            ->where('start_date', '<=', $now)
            ->where('end_date', '>=', $now)
            ->whereColumn('used_count', '<', 'usage_limit') // Còn lượt sử dụng
            ->orderBy('created_at', 'desc') // Mới nhất lên đầu
            ->get();

        return $this->success($coupons, 'Lấy danh sách mã khuyến mãi thành công');
    }
}