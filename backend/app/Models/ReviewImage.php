<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReviewImage extends Model
{
    use HasFactory;

    protected $fillable = ['review_id', 'image_url'];

    protected $appends = ['full_url'];

    public function review()
    {
        return $this->belongsTo(Review::class);
    }

    public function getFullUrlAttribute(): ?string
    {
        if (!$this->image_url) return null;
        if (str_starts_with($this->image_url, 'http')) return $this->image_url;
        return asset('storage/' . $this->image_url);
    }
}