<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Traits\ApiResponse;

class ProductController extends Controller
{
    use ApiResponse;

    // Hàm lấy chi tiết sản phẩm cho khách hàng (Đã chuyển từ Admin sang)
    public function showdetail($slug)
    {
        $product = Product::active()
            ->where('slug', $slug)
            ->with(['images', 'variants.size', 'variants.color', 'discounts', 'category', 'brand'])
            ->first();

        if (!$product) {
            return $this->error('Sản phẩm không tồn tại', null, 404);
        }

        // Lấy 15 sản phẩm liên quan
        $limit = 15;
        $relatedProducts = collect();

        // 1. Ưu tiên lấy sản phẩm cùng thương hiệu
        if ($product->brand_id) {
            $relatedProducts = Product::active()
                ->where('id', '!=', $product->id)
                ->where('brand_id', $product->brand_id)
                ->with(['images', 'variants', 'discounts'])
                ->inRandomOrder()
                ->take($limit)
                ->get();
        }

        // 2. Nếu cùng thương hiệu không đủ 15 cái, lấy thêm sản phẩm ngẫu nhiên bù vào
        if ($relatedProducts->count() < $limit) {
            $excludeIds = $relatedProducts->pluck('id')->push($product->id)->toArray();
            
            $randomProducts = Product::active()
                ->whereNotIn('id', $excludeIds)
                ->with(['images', 'variants', 'discounts'])
                ->inRandomOrder()
                ->take($limit - $relatedProducts->count())
                ->get();

            $relatedProducts = $relatedProducts->merge($randomProducts);
        }

        // Gộp dữ liệu trả về
        $data = (new ProductDetailResource($product))->resolve();
        $data['related_products'] = ProductResource::collection($relatedProducts);

        return $this->success($data, 'Lấy chi tiết sản phẩm thành công');
    }
}