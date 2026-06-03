<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Movement extends Model
{
    use HasFactory;

    protected $fillable = [
        'reference', 'type', 'product_id', 'warehouse_id',
        'destination_warehouse_id', 'quantity', 'unit_cost',
        'quantity_before', 'quantity_after', 'notes',
        'document_ref', 'user_id',
    ];

    protected $casts = [
        'quantity'        => 'decimal:3',
        'unit_cost'       => 'decimal:2',
        'quantity_before' => 'decimal:3',
        'quantity_after'  => 'decimal:3',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function destinationWarehouse()
    {
        return $this->belongsTo(Warehouse::class, 'destination_warehouse_id');
    }
}
