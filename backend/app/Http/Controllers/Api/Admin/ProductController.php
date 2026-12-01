<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProductRequest;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ProductImage;
use App\Models\ProductDiscount;
use App\Traits\ApiResponse;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductResource; // <-- CỰC KỲ QUAN TRỌNG, PHẢI CÓ DÒNG NÀY


class ProductController extends Controller
{
    use ApiResponse;

    public function index()
    {
        // Lấy sản phẩm kèm ảnh chính, danh mục, thương hiệu
        $products = Product::with(['images', 'category', 'brand', 'variants'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);
        return $this->success($products, 'Lấy danh sách sản phẩm thành công');
    }

    public function store(ProductRequest $request)
    {
        try {
            DB::beginTransaction();

            $data = $request->validated();
            $data['slug'] = Str::slug($data['name']) . '-' . Str::random(5);

            // 1. Tạo sản phẩm
            $product = Product::create($data);

            // 2. Tạo ảnh chính (nếu có)
                      // 2. Tạo ảnh (Lưu nhiều ảnh theo màu)
            if (!empty($data['images'])) {
                foreach ($data['images'] as $img) {
                    ProductImage::create([
                        'product_id' => $product->id,
                        'color_id'   => $img['color_id'],
                        'image_url'  => $img['url'],
                        'is_primary' => $img === 0 ? 1 : 0
                    ]);
                }
            }
            // 3. Tạo các biến thể
            foreach ($data['variants'] as $variant) {
                $variant['product_id'] = $product->id;
                ProductVariant::create($variant);
            }

            // 4. Tạo Flash Sale (nếu có nhập %)
            if (!empty($data['discount_percent']) && $data['discount_percent'] > 0) {
                ProductDiscount::create([
                    'product_id' => $product->id,
                    'discount_percent' => $data['discount_percent'],
                    'start_date' => $data['discount_start'],
                    'end_date' => $data['discount_end'],
                    'status' => 1
                ]);
            }

            DB::commit();
            return $this->success($product, 'Thêm sản phẩm thành công', 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return $this->error('Lỗi: ' . $e->getMessage(), null, 500);
        }
    }

    public function show(Product $product)
    {
        // Lấy kèm biến thể, ảnh và flash sale hiện tại
        $product->load(['variants.size', 'variants.color', 'images', 'discounts']);
        return $this->success($product, 'Lấy chi tiết sản phẩm thành công');
    }
        public function showdetail($slug)
    {
        $product = Product::active()
            ->where('slug', $slug)
            ->with(['images', 'variants.size', 'variants.color', 'discounts', 'category', 'brand'])
            ->first();

        if (!$product) {
            return $this->error('Sản phẩm không tồn tại', null, 404);
        }

        // Lấy 5 sản phẩm liên quan
        $limit = 5;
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

        // 2. Nếu cùng thương hiệu không đủ 5 cái, lấy thêm sản phẩm ngẫu nhiên bù vào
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
    public function update(ProductRequest $request, Product $product)
    {
        try {
            DB::beginTransaction();
            $data = $request->validated();

            // 1. Cập nhật thông tin cơ bản
            $product->update($data);

            // 2. Cập nhật ảnh (Xóa ảnh cũ, thêm ảnh mới)
                       // 2. Cập nhật ảnh (Xóa hết ảnh cũ, thêm lại từ đầu cho nhanh)
            $product->images()->delete();
            if (!empty($data['images'])) {
                foreach ($data['images'] as $img) {
                    ProductImage::create([
                        'product_id' => $product->id,
                        'color_id'   => $img['color_id'],
                        'image_url'  => $img['url'],
                    ]);
                }
            }

            // 3. Cập nhật biến thể (Cách nhanh nhất: Xóa hết biến thể cũ, tạo lại)
            // Lưu ý: FK order_items đang để SET NULL nên xóa ko sao
            $product->variants()->delete();
            foreach ($data['variants'] as $variant) {
                $variant['product_id'] = $product->id;
                ProductVariant::create($variant);
            }

            // 4. Cập nhật Flash Sale
            $product->discounts()->delete(); // Xóa cũ
            if (!empty($data['discount_percent']) && $data['discount_percent'] > 0) {
                ProductDiscount::create([
                    'product_id' => $product->id,
                    'discount_percent' => $data['discount_percent'],
                    'start_date' => $data['discount_start'],
                    'end_date' => $data['discount_end'],
                    'status' => 1
                ]);
            }

            DB::commit();
            return $this->success($product, 'Cập nhật sản phẩm thành công');

        } catch (\Exception $e) {
            DB::rollBack();
            return $this->error('Lỗi: ' . $e->getMessage(), null, 500);
        }
    }

    public function destroy(Product $product)
    {
        $product->delete(); // Xóa mềm
        return $this->success(null, 'Xóa sản phẩm thành công');
    }
}