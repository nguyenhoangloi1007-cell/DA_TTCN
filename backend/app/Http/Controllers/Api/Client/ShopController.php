<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\Category;
use App\Models\Brand;
use App\Models\Color;
use App\Models\Size;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class ShopController extends Controller
{
    use ApiResponse;

    // Lấy danh sách sản phẩm có bộ lọc và phân trang
    public function index(Request $request)
    {
        $query = Product::active()->with(['images', 'variants', 'discounts', 'brand']);

         if ($request->has('keyword') && $request->keyword != '') {
            $keyword = trim($request->keyword);
            
            $query->where(function($q) use ($keyword) {
                // 1. Tìm trên Tên Sản phẩm
                $q->where('name', 'like', '%' . $keyword . '%')
                  
                  // 2. Tìm trên Tên Thương hiệu
                  ->orWhereHas('brand', function($bq) use ($keyword) {
                      $bq->where('name', 'like', '%' . $keyword . '%');
                  })
                  
                  // 3. Tìm trên Tên Danh mục (ĐÃ FIX: Tìm cả Danh mục cha)
                  ->orWhereHas('category', function($cq) use ($keyword) {
                      // Kiểm tra tên danh mục hiện tại
                      $cq->where('name', 'like', '%' . $keyword . '%')
                         // HOẶC kiểm tra tên danh mục cha của nó
                         ->orWhereHas('parent', function($pq) use ($keyword) {
                             $pq->where('name', 'like', '%' . $keyword . '%');
                         });
                  });
                  
                // Lưu ý: Đã xóa SOUNDEX vì nó chỉ đọc từ đầu tiên (chữ "Áo"), 
                // không thể tìm mờ các từ phía sau (như "tennis").
            });
        }

        // 2. Lọc theo Danh mục (Nếu chọn danh mục cha, sẽ lấy cả sản phẩm của danh mục con)
        if ($request->has('category_id') && $request->category_id != '') {
            $category = Category::find($request->category_id);
            if ($category && $category->parent_id === null) {
                $childIds = Category::where('parent_id', $category->id)->pluck('id')->toArray();
                $childIds[] = $category->id;
                $query->whereIn('category_id', $childIds);
            } else {
                $query->where('category_id', $request->category_id);
            }
        }

        // 3. Lọc theo Thương hiệu (Mảng)
        if ($request->has('brands') && is_array($request->brands)) {
            $query->whereIn('brand_id', $request->brands);
        }

        // 4. Lọc theo Màu sắc & Size (Dựa vào bảng variants)
        if ($request->has('color_id') && $request->color_id != '') {
            $query->whereHas('variants', fn($q) => $q->where('color_id', $request->color_id));
        }
        if ($request->has('size_id') && $request->size_id != '') {
            $query->whereHas('variants', fn($q) => $q->where('size_id', $request->size_id));
        }

                // 5. Lọc theo Khoảng giá
                // 5. Lọc theo Khoảng giá
        if ($request->filled('min_price')) {
            $query->whereHas('variants', function($q) use ($request) {
                $q->where('price', '>=', $request->min_price);
                if ($request->filled('max_price')) {
                    $q->where('price', '<=', $request->max_price);
                }
            });
        } elseif ($request->filled('max_price')) {
            $query->whereHas('variants', function($q) use ($request) {
                $q->where('price', '<=', $request->max_price);
            });
        }

        // 6. Sắp xếp
        $sort = $request->get('sort', 'newest');
        if ($sort == 'price_asc') {
            $query->withMin('variants', 'price')->orderBy('variants_min_price', 'asc');
        } elseif ($sort == 'price_desc') {
            $query->withMin('variants', 'price')->orderBy('variants_min_price', 'desc');
        } elseif ($sort == 'bestseller') {
            $query->orderBy('sold_count', 'desc');
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // 7. Phân trang (12 sản phẩm/trang)
        $products = $query->paginate(12)->withQueryString();

        // Format lại dữ liệu bằng Resource để đồng bộ với trang chủ
        $formattedData = ProductResource::collection($products)->resolve();
        
        return $this->success([
            'data' => $formattedData,
            'current_page' => $products->currentPage(),
            'last_page' => $products->lastPage(),
            'total' => $products->total(),
        ], 'Lấy danh sách sản phẩm thành công');
    }

    // Lấy dữ liệu cho Sidebar (Danh mục, Hãng, Màu, Size)
    public function filters()
    {
        $categories = Category::active()
            ->whereNull('parent_id')
            ->with(['children' => function($q) {
                $q->where('status', 'active');
            }])
            ->orderBy('sort_order')
            ->get();

        $brands = Brand::where('status', 'active')->orderBy('name')->get();
        $colors = Color::orderBy('sort_order')->get();
        $sizes = Size::orderBy('sort_order')->get();

        return $this->success([
            'categories' => $categories,
            'brands' => $brands,
            'colors' => $colors,
            'sizes' => $sizes
        ], 'Lấy bộ lọc thành công');
    }
}