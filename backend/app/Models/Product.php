<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'category_id', 'brand_id', 'name', 'slug',
        'short_description', 'description', 'material', 'gender',
        'base_price', 'sold_count', 'rating_avg', 'rating_count',
        'is_featured', 'status',
    ];

    protected $casts = [
        'base_price'   => 'decimal:2',
        'rating_avg'   => 'decimal:2',
        'sold_count'   => 'integer',
        'rating_count' => 'integer',
        'is_featured'  => 'boolean',
        'created_at'   => 'datetime',
    ];

    // Tự sinh slug nếu chưa có
    protected static function booted()
    {
        static::creating(function ($product) {
            if (empty($product->slug)) {
                $product->slug = Str::slug($product->name) . '-' . Str::random(5);
            }
        });
    }

    // ===== Quan hệ =====

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function primaryImage()
    {
        return $this->hasOne(ProductImage::class)->where('is_primary', 1);
    }

    public function discounts()
    {
        return $this->hasMany(ProductDiscount::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class)->where('status', 'approved');
    }

    // ===== Scopes =====

    public function scopeActive($q)
    {
        return $q->where('status', 'active');
    }

    public function scopeFeatured($q)
    {
        return $q->where('is_featured', 1);
    }

    // ===== Accessors =====

    // % giảm giá đang có hiệu lực
    public function getActiveDiscountAttribute(): int
    {
        $now = now();
        $discount = $this->discounts
            ->where('status', 1)
            ->where('start_date', '<=', $now)
            ->where('end_date', '>=', $now)
            ->sortByDesc('discount_percent')
            ->first();

        return $discount ? (int) $discount->discount_percent : 0;
    }

    // Giá bán cuối cùng (đã áp dụng discount)
    public function getFinalPriceAttribute(): float
    {
        $percent = $this->active_discount;
        return $percent > 0
            ? round($this->base_price * (100 - $percent) / 100)
            : (float) $this->base_price;
    }

    // Tổng tồn kho
    public function getTotalStockAttribute(): int
    {
        return $this->variants()->sum('stock_quantity');
    }
}