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
        // Lấy 5 danh mục gốc
        $categories = Category::active()->root()->orderBy('sort_order')->take(5)->get();

        // Lấy sản phẩm nổi bật
        $featuredProducts = Product::active()
            ->featured()
            ->with(['images', 'variants', 'discounts', 'brand'])
            ->orderBy('created_at', 'desc')
            ->take(8)
            ->get();

        // Lấy sản phẩm mới nhất
        $newProducts = Product::active()
            ->with(['images', 'variants', 'discounts', 'brand'])
            ->orderBy('created_at', 'desc')
            ->take(8)
            ->get();

        // Lấy sản phẩm bán chạy
        $bestSellers = Product::active()
            ->with(['images', 'variants', 'discounts', 'brand'])
            ->orderBy('sold_count', 'desc')
            ->take(8)
            ->get();

        // Lấy sản phẩm Flash Sale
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