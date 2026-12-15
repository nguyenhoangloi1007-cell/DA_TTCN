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
use App\Http\Resources\ProductResource;

class ProductController extends Controller
{
    use ApiResponse;

    public function index()
    {
     $products = Product::with(['images', 'category', 'brand', 'variants'])
            ->orderBy('id', 'desc')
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

            // 2. Tạo ảnh
            if (!empty($data['images'])) {
                foreach ($data['images'] as $index => $img) {
                    ProductImage::create([
                        'product_id' => $product->id,
                        'color_id'   => $img['color_id'],
                        'image_url'  => $img['url'],
                        'is_primary' => $index === 0 ? 1 : 0
                    ]);
                }
            }

            // 3. Tạo biến thể
            foreach ($data['variants'] as $variant) {
                $variant['product_id'] = $product->id;
                ProductVariant::create($variant);
            }

            // 4. TẠO FLASH SALE (Nếu có nhập %)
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
        $product->load(['variants.size', 'variants.color', 'images', 'discounts']);
        return $this->success($product, 'Lấy chi tiết sản phẩm thành công');
    }

    public function update(ProductRequest $request, Product $product)
    {
        try {
            DB::beginTransaction();
            $data = $request->validated();

            // 1. Cập nhật thông tin cơ bản
            $product->update($data);

            // 2. Cập nhật ảnh (Xóa cũ, tạo mới)
            $product->images()->delete();
            if (!empty($data['images'])) {
                foreach ($data['images'] as $index => $img) {
                    ProductImage::create([
                        'product_id' => $product->id,
                        'color_id'   => $img['color_id'],
                        'image_url'  => $img['url'],
                        'is_primary' => $index === 0 ? 1 : 0
                    ]);
                }
            }

            // 3. Cập nhật biến thể
            $product->variants()->delete();
            foreach ($data['variants'] as $variant) {
                $variant['product_id'] = $product->id;
                ProductVariant::create($variant);
            }

            // 4. CẬP NHẬT FLASH SALE
            $product->discounts()->delete(); // Xóa cấu hình cũ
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