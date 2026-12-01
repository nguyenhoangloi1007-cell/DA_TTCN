<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductDiscount extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id', 'discount_percent',
        'start_date', 'end_date', 'status',
    ];

    protected $casts = [
        'discount_percent' => 'integer',
        'start_date'       => 'datetime',
        'end_date'         => 'datetime',
        'status'           => 'boolean',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function scopeActive($q)
    {
        $now = now();
        return $q->where('status', 1)
                 ->where('start_date', '<=', $now)
                 ->where('end_date', '>=', $now);
    }
}