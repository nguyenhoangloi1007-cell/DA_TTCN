<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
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
        ]);

        $user = $request->user();
        $cart = Cart::where('user_id', $user->id)->first();

        if (!$cart || $cart->items()->count() === 0) {
            return $this->error('Giỏ hàng đang trống', null, 400);
        }

        try {
            DB::beginTransaction();

            // Lấy giỏ hàng kèm theo biến thể, sản phẩm, ảnh, giảm giá
            $cartItems = $cart->items()->with([
                'variant.size', 
                'variant.color', 
                'variant.product.images', 
                'variant.product.discounts'
            ])->get();
            
            $subtotal = 0;
            
            // 1. Tính tổng tiền
            foreach ($cartItems as $item) {
                if (!$item->variant || !$item->variant->product) {
                    throw new \Exception('Sản phẩm không tồn tại trong giỏ hàng');
                }

                $basePrice = $item->variant->price;
                $discount = $item->variant->product->active_discount;
                $finalPrice = $discount > 0 ? $basePrice * (100 - $discount) / 100 : $basePrice;
                $subtotal += $finalPrice * $item->quantity;
            }

            $shippingFee = 0;
            $total = $subtotal + $shippingFee;

            // 2. Tạo Đơn hàng
            $order = Order::create([
                'order_code' => 'ORD-' . strtoupper(Str::random(8)),
                'user_id' => $user->id,
                'recipient_name' => $request->recipient_name,
                'recipient_phone' => $request->recipient_phone,
                'recipient_email' => $request->recipient_email,
                'shipping_province' => $request->shipping_province,
                'shipping_district' => $request->shipping_district,
                'shipping_ward' => $request->shipping_ward,
                'shipping_address_line' => $request->shipping_address_line,
                'subtotal' => $subtotal,
                'discount_amount' => 0,
                'shipping_fee' => $shippingFee,
                'total' => $total,
                'status' => 'pending',
                'payment_method' => 'cod',
                'payment_status' => 'unpaid',
                'note' => $request->note,
            ]);

            // 3. Lưu chi tiết đơn & Trừ kho
            foreach ($cartItems as $item) {
                $variant = $item->variant;
                $product = $variant->product;
                
                $basePrice = $variant->price;
                $discount = $product->active_discount;
                $finalPrice = $discount > 0 ? $basePrice * (100 - $discount) / 100 : $basePrice;

                // Lấy ảnh: Ưu tiên ảnh của biến thể, nếu không có thì lấy ảnh đầu tiên của sản phẩm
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

                // Trừ kho
                $variant->decrement('stock_quantity', $item->quantity);
                
                // Cộng lượt bán
                $product->increment('sold_count', $item->quantity);
            }

            // 4. Xóa giỏ hàng
            $cart->items()->delete();

            DB::commit();

            return $this->success($order, 'Đặt hàng thành công');

        } catch (\Exception $e) {
            DB::rollBack();
            // Ghi log chi tiết ra file để dễ debug
            Log::error('Lỗi thanh toán: ' . $e->getMessage(), [
                'file' => $e->getFile(),
                'line' => $e->getLine()
            ]);
            return $this->error('Có lỗi xảy ra khi đặt hàng: ' . $e->getMessage(), null, 500);
        }
    }
}