<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductVariant extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id', 'size_id', 'color_id',
        'sku', 'price', 'stock_quantity', 'image', 'status',
    ];

    protected $casts = [
        'price'          => 'decimal:2',
        'stock_quantity' => 'integer',
    ];

    // ===== Quan hệ =====

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function size()
    {
        return $this->belongsTo(Size::class);
    }

    public function color()
    {
        return $this->belongsTo(Color::class);
    }

    public function cartItems()
    {
        return $this->hasMany(CartItem::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class);
    }

    // ===== Scopes =====

    public function scopeInStock($q)
    {
        return $q->where('stock_quantity', '>', 0);
    }

    public function scopeActive($q)
    {
        return $q->where('status', 'active');
    }

    // Trừ kho — dùng trong transaction
    public function decreaseStock(int $qty): bool
    {
        if ($this->stock_quantity < $qty) {
            return false;
        }
        $this->decrement('stock_quantity', $qty);
        return true;
    }

    public function increaseStock(int $qty): void
    {
        $this->increment('stock_quantity', $qty);
    }
}