<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\ProductVariant;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CartController extends Controller
{
    use ApiResponse;

    // Lấy thông tin giỏ hàng
    public function index(Request $request)
    {
        $cart = Cart::firstOrCreate(['user_id' => $request->user()->id]);
        
        $items = CartItem::with(['variant.product.images', 'variant.product.discounts', 'variant.size', 'variant.color'])
            ->where('cart_id', $cart->id)
            ->get()
            ->map(function ($item) {
                $product = $item->variant->product;
                $basePrice = $item->variant->price;
                $discount = $product->active_discount; // Lấy % giảm giá từ Accessor trong Model
                $finalPrice = $discount > 0 ? $basePrice * (100 - $discount) / 100 : $basePrice;
                
                return [
                    'id' => $item->id,
                    'variant_id' => $item->variant_id,
                    'quantity' => $item->quantity,
                    'stock' => $item->variant->stock_quantity,
                    'product_name' => $product->name,
                    'image' => $item->variant->image ?? ($product->images->first()->image_url ?? null),
                    'size' => $item->variant->size->name,
                    'color' => $item->variant->color->name,
                    'base_price' => (float) $basePrice,
                    'discount_percent' => $discount,
                    'final_price' => (float) $finalPrice,
                    'subtotal' => (float) ($finalPrice * $item->quantity)
                ];
            });

        $total = $items->sum('subtotal');

        return $this->success([
            'items' => $items,
            'total' => $total,
            'total_items' => $items->sum('quantity')
        ], 'Lấy giỏ hàng thành công');
    }

    // Thêm vào giỏ
    public function add(Request $request)
    {
        $request->validate([
            'variant_id' => 'required|exists:product_variants,id',
            'quantity' => 'required|integer|min:1'
        ]);

        $variant = ProductVariant::findOrFail($request->variant_id);
        
        if ($variant->stock_quantity < $request->quantity) {
            return $this->error('Số lượng trong kho không đủ', null, 400);
        }

        $cart = Cart::firstOrCreate(['user_id' => $request->user()->id]);
        
        $cartItem = CartItem::where('cart_id', $cart->id)
            ->where('variant_id', $variant->id)
            ->first();

        if ($cartItem) {
            $newQty = $cartItem->quantity + $request->quantity;
            if ($newQty > $variant->stock_quantity) {
                return $this->error('Số lượng vượt quá tồn kho', null, 400);
            }
            $cartItem->update(['quantity' => $newQty]);
        } else {
            CartItem::create([
                'cart_id' => $cart->id,
                'variant_id' => $variant->id,
                'quantity' => $request->quantity
            ]);
        }

        return $this->success(null, 'Thêm vào giỏ hàng thành công');
    }

    // Cập nhật số lượng
    public function update(Request $request, $id)
    {
        $request->validate(['quantity' => 'required|integer|min:1']);
        
        $item = CartItem::where('id', $id)
            ->whereHas('cart', fn($q) => $q->where('user_id', $request->user()->id))
            ->firstOrFail();

        if ($request->quantity > $item->variant->stock_quantity) {
            return $this->error('Số lượng vượt quá tồn kho', null, 400);
        }

        $item->update(['quantity' => $request->quantity]);
        return $this->success(null, 'Cập nhật số lượng thành công');
    }

    // Xóa khỏi giỏ
    public function remove(Request $request, $id)
    {
        $item = CartItem::where('id', $id)
            ->whereHas('cart', fn($q) => $q->where('user_id', $request->user()->id))
            ->firstOrFail();
            
        $item->delete();
        return $this->success(null, 'Đã xóa sản phẩm khỏi giỏ');
    }
}