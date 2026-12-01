<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'base_price' => (float) $this->base_price,
            'final_price' => (float) $this->final_price,
            'discount_percent' => $this->active_discount,
            'description' => $this->description,
            'material' => $this->material,
            'category' => $this->category ? $this->category->name : 'Đang cập nhật',
            'brand' => $this->brand ? $this->brand->name : 'MonoThreads',
            'rating_avg' => (float) $this->rating_avg,
            'rating_count' => $this->rating_count,
            
            // Lấy tất cả ảnh
                        // Lấy tất cả ảnh kèm màu
            'images' => $this->images->map(function ($img) {
                return [
                    'url' => $img->image_url,
                    'color_id' => $img->color_id,
                ];
            }),
            
            // Lấy tất cả biến thể (kèm color_id để frontend lọc)
            'variants' => $this->variants->map(function ($variant) {
                return [
                    'id' => $variant->id,
                    'size' => $variant->size ? $variant->size->name : '',
                    'color_id' => $variant->color_id,
                    'color_name' => $variant->color ? $variant->color->name : '',
                    'color_hex' => $variant->color ? $variant->color->hex_code : '#000',
                    'stock' => $variant->stock_quantity,
                                        'price' => (float) $variant->price, // <-- Dòng quan trọng cần thêm

                ];
            }),
        ];
    }
}