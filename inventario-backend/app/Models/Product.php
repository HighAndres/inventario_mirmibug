<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name', 'sku', 'barcode', 'description', 'category_id',
        'cost_price', 'sale_price', 'unit', 'min_stock', 'max_stock',
        'image', 'attributes', 'is_active', 'track_stock',
    ];

    protected $casts = [
        'cost_price'  => 'decimal:2',
        'sale_price'  => 'decimal:2',
        'attributes'  => 'array',   // atributos dinámicos en JSON
        'is_active'   => 'boolean',
        'track_stock' => 'boolean',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function stock()
    {
        return $this->hasMany(Stock::class);
    }

    public function movements()
    {
        return $this->hasMany(Movement::class);
    }

    public function getTotalStockAttribute(): float
    {
        return $this->stock->sum('quantity');
    }

    public function getIsCriticalAttribute(): bool
    {
        return $this->stock->sum('quantity') <= $this->min_stock;
    }
}
