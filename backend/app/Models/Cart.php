<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cart extends Model
{
    use HasFactory;

    protected $fillable = ['user_id'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function items()
    {
        return $this->hasMany(CartItem::class);
    }

    // Tổng tiền giỏ hàng
    public function getTotalAttribute(): float
    {
        return $this->items->sum(function ($item) {
            return $item->variant->price * $item->quantity;
        });
    }

    // Tổng số lượng sản phẩm
    public function getTotalQuantityAttribute(): int
    {
        return $this->items->sum('quantity');
    }
}