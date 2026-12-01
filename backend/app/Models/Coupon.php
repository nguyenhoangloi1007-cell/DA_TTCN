<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    use HasFactory;

    protected $fillable = [
        'code', 'name', 'description', 'type', 'value',
        'min_order_value', 'max_discount',
        'usage_limit', 'usage_per_user', 'used_count',
        'start_date', 'end_date', 'status',
    ];

    protected $casts = [
        'value'           => 'decimal:2',
        'min_order_value' => 'decimal:2',
        'max_discount'    => 'decimal:2',
        'usage_limit'     => 'integer',
        'usage_per_user'  => 'integer',
        'used_count'      => 'integer',
        'start_date'      => 'datetime',
        'end_date'        => 'datetime',
        'status'          => 'boolean',
    ];

    public function usages()
    {
        return $this->hasMany(CouponUsage::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    // ===== Tính toán giảm giá =====

    public function calculateDiscount(float $subtotal): float
    {
        if ($subtotal < $this->min_order_value) {
            return 0;
        }

        $discount = $this->type === 'percent'
            ? $subtotal * $this->value / 100
            : (float) $this->value;

        if ($this->max_discount > 0 && $discount > $this->max_discount) {
            $discount = $this->max_discount;
        }

        return min($discount, $subtotal);
    }

    public function isValidFor(float $subtotal, int $userId): array
    {
        $now = now();

        if (!$this->status) {
            return ['success' => false, 'message' => 'Mã đã bị khóa'];
        }
        if ($now < $this->start_date) {
            return ['success' => false, 'message' => 'Mã chưa đến thời gian áp dụng'];
        }
        if ($now > $this->end_date) {
            return ['success' => false, 'message' => 'Mã đã hết hạn'];
        }
        if ($subtotal < $this->min_order_value) {
            return [
                'success' => false,
                'message' => 'Đơn hàng chưa đạt mức tối thiểu ' . number_format($this->min_order_value) . 'đ',
            ];
        }
        if ($this->used_count >= $this->usage_limit) {
            return ['success' => false, 'message' => 'Mã đã hết lượt dùng'];
        }

        $userUsed = $this->usages()->where('user_id', $userId)->count();
        if ($userUsed >= $this->usage_per_user) {
            return ['success' => false, 'message' => 'Bạn đã dùng hết lượt cho mã này'];
        }

        return ['success' => true, 'discount' => $this->calculateDiscount($subtotal)];
    }
}