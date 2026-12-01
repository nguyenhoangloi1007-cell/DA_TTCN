<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Http\Resources\CategoryResource;
use App\Models\Product;
use App\Models\Category;
use App\Traits\ApiResponse;

class HomeController extends Controller
{
    use ApiResponse;

    public function index()
    {
        // 1. Lấy 5 danh mục gốc
        $categories = Category::active()->root()->orderBy('sort_order')->take(5)->get();

        // 2. Lấy 8 sản phẩm nổi bật (Thêm 'brand' vào with)
        $featuredProducts = Product::active()
            ->featured()
            ->with(['images', 'variants', 'discounts', 'brand'])
            ->orderBy('created_at', 'desc')
            ->take(8)
            ->get();

        // 3. Lấy 8 sản phẩm mới nhất (Thêm 'brand' vào with)
        $newProducts = Product::active()
            ->with(['images', 'variants', 'discounts', 'brand'])
            ->orderBy('created_at', 'desc')
            ->take(8)
            ->get();

        // 4. Lấy 8 sản phẩm bán chạy (Thêm 'brand' vào with)
        $bestSellers = Product::active()
            ->with(['images', 'variants', 'discounts', 'brand'])
            ->orderBy('sold_count', 'desc')
            ->take(8)
            ->get();

        // 5. Lấy 8 sản phẩm Flash Sale (Thêm 'brand' vào with)
        $flashSales = Product::active()
            ->whereHas('discounts', function($query) {
                $query->where('status', 1)
                      ->where('start_date', '<=', now())
                      ->where('end_date', '>=', now());
            })
            ->with(['images', 'variants', 'discounts', 'brand'])
            ->take(8)
            ->get();

        return $this->success([
            'categories' => CategoryResource::collection($categories),
            'featured_products' => ProductResource::collection($featuredProducts),
            'new_products' => ProductResource::collection($newProducts),
            'best_sellers' => ProductResource::collection($bestSellers),
            'flash_sales' => ProductResource::collection($flashSales),
        ], 'Lấy dữ liệu trang chủ thành công');
    }
}