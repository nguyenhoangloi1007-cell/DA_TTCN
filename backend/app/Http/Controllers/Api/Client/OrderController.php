<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Coupon;
use App\Models\CouponUsage;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class OrderController extends Controller
{
    use ApiResponse;

    public function checkout(Request $request)
    {
        $request->validate([
            'recipient_name' => 'required|string|max:255',
            'recipient_phone' => 'required|string|max:20',
            'recipient_email' => 'nullable|email',
            'shipping_province' => 'required|string',
            'shipping_district' => 'required|string',
            'shipping_ward' => 'required|string',
            'shipping_address_line' => 'required|string',
            'note' => 'nullable|string',
            'pttt' => 'required|in:cod,bank,momo',
            'coupon_code' => 'nullable|string',
        ]);

        $user = $request->user();
        $cart = Cart::where('user_id', $user->id)->first();

        if (!$cart || $cart->items()->count() === 0) {
            return $this->error('Giỏ hàng đang trống', null, 400);
        }

        try {
            DB::beginTransaction();

            $cartItems = $cart->items()->with([
                'variant.size', 
                'variant.color', 
                'variant.product.images', 
                'variant.product.discounts'
            ])->get();
            
            $subtotal = 0;
            
            // 1. Tính tổng tiền gốc
            foreach ($cartItems as $item) {
                if (!$item->variant || !$item->variant->product) {
                    throw new \Exception('Sản phẩm không tồn tại trong giỏ hàng');
                }

                $basePrice = $item->variant->price;
                $discount = $item->variant->product->active_discount;
                $finalPrice = $discount > 0 ? $basePrice * (100 - $discount) / 100 : $basePrice;
                $subtotal += $finalPrice * $item->quantity;
            }

            // 2. Tính toán mã giảm giá (Nếu có)
            $discountAmount = 0;
            $couponId = null;
            $couponCode = null;

            if ($request->filled('coupon_code')) {
                $coupon = Coupon::where('code', $request->coupon_code)->first();
                if ($coupon) {
                    $check = $coupon->isValidFor($subtotal, $user->id);
                    if ($check['success']) {
                        $discountAmount = $check['discount'];
                        $couponId = $coupon->id;
                        $couponCode = $coupon->code;
                    }
                }
            }

            $shippingFee = 0;
            $total = $subtotal + $shippingFee - $discountAmount;
            if ($total < 0) $total = 0;

            // ==========================================
            // XỬ LÝ TRẠNG THÁI THANH TOÁN BAN ĐẦU
            // Nếu chọn SePay (bank) -> Đã thanh toán luôn
            // Nếu chọn COD hoặc MoMo -> Chưa thanh toán
            // ==========================================
            $initialPaymentStatus = ($request->pttt === 'bank') ? 'paid' : 'unpaid';

            // 3. Tạo Đơn hàng
            $order = Order::create([
                'order_code' => 'ORD' . strtoupper(Str::random(8)),
                'user_id' => $user->id,
                'recipient_name' => $request->recipient_name,
                'recipient_phone' => $request->recipient_phone,
                'recipient_email' => $request->recipient_email,
                'shipping_province' => $request->shipping_province,
                'shipping_district' => $request->shipping_district,
                'shipping_ward' => $request->shipping_ward,
                'shipping_address_line' => $request->shipping_address_line,
                'subtotal' => $subtotal,
                'discount_amount' => $discountAmount,
                'shipping_fee' => $shippingFee,
                'total' => $total,
                'coupon_id' => $couponId,
                'coupon_code' => $couponCode,
                'status' => 'pending',
                'payment_method' => $request->pttt, 
                'payment_status' => $initialPaymentStatus, // <-- Áp dụng logic mới
                'note' => $request->note,
            ]);

            // 4. Lưu chi tiết đơn & Trừ kho
            foreach ($cartItems as $item) {
                $variant = $item->variant;
                $product = $variant->product;
                
                $basePrice = $variant->price;
                $discount = $product->active_discount;
                $finalPrice = $discount > 0 ? $basePrice * (100 - $discount) / 100 : $basePrice;

                $image = $variant->image;
                if (!$image && $product->images->first()) {
                    $image = $product->images->first()->image_url;
                }

                OrderItem::create([
                    'order_id' => $order->id,
                    'variant_id' => $variant->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_image' => $image,
                    'size_name' => $variant->size ? $variant->size->name : '',
                    'color_name' => $variant->color ? $variant->color->name : '',
                    'sku' => $variant->sku,
                    'price' => $finalPrice,
                    'quantity' => $item->quantity,
                    'subtotal' => $finalPrice * $item->quantity,
                ]);

                $variant->decrement('stock_quantity', $item->quantity);
                $product->increment('sold_count', $item->quantity);
            }

            // 5. Ghi nhận lịch sử dùng mã (Nếu có)
            if ($couponId) {
                CouponUsage::create([
                    'coupon_id' => $couponId,
                    'user_id' => $user->id,
                    'order_id' => $order->id,
                    'used_at' => now()
                ]);
                Coupon::where('id', $couponId)->increment('used_count');
            }

            // 6. Xóa giỏ hàng
            $cart->items()->delete();

            DB::commit();

            return $this->success($order, 'Đặt hàng thành công');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Lỗi thanh toán: ' . $e->getMessage(), [
                'file' => $e->getFile(),
                'line' => $e->getLine()
            ]);
            return $this->error('Có lỗi xảy ra khi đặt hàng: ' . $e->getMessage(), null, 500);
        }
    }
}