<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $firstVariant = $this->variants->first();
        $price = $firstVariant ? (float) $firstVariant->price : 0;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'price' => $price, 
            'discount_percent' => $this->active_discount,
            'final_price' => $this->active_discount > 0 
                ? $price * (100 - $this->active_discount) / 100 
                : $price,
            'image' => $this->images->first() ? $this->images->first()->image_url : null,
            'rating_avg' => (float) $this->rating_avg,
            'sold_count' => $this->sold_count,
            'brand' => $this->brand ? $this->brand->name : null, // <-- CỰC KỲ QUAN TRỌNG
        ];
    }
}