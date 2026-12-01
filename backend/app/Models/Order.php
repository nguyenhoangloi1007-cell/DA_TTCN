<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_code', 'user_id',
        'recipient_name', 'recipient_phone', 'recipient_email',
        'shipping_province', 'shipping_district', 'shipping_ward', 'shipping_address_line',
        'subtotal', 'discount_amount', 'shipping_fee', 'total',
        'coupon_id', 'coupon_code',
        'status', 'payment_method', 'payment_status',
        'note', 'cancelled_reason',
        'confirmed_at', 'shipped_at', 'delivered_at', 'cancelled_at',
    ];

    protected $casts = [
        'subtotal'        => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'shipping_fee'    => 'decimal:2',
        'total'           => 'decimal:2',
        'confirmed_at'    => 'datetime',
        'shipped_at'      => 'datetime',
        'delivered_at'    => 'datetime',
        'cancelled_at'    => 'datetime',
        'created_at'      => 'datetime',
    ];

    // ===== Quan hệ =====

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function coupon()
    {
        return $this->belongsTo(Coupon::class);
    }

    // ===== Helpers =====

    public function canCancel(): bool
    {
        return in_array($this->status, ['pending', 'confirmed']);
    }

    public function isDelivered(): bool
    {
        return $this->status === 'delivered';
    }
}