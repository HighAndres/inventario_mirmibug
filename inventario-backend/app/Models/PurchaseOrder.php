<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class PurchaseOrder extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'folio', 'supplier_id', 'warehouse_id', 'created_by',
        'status', 'expected_date', 'received_date',
        'subtotal', 'tax_rate', 'tax_amount', 'total',
        'currency', 'notes',
    ];

    protected $casts = [
        'expected_date' => 'date',
        'received_date' => 'date',
        'subtotal'      => 'decimal:2',
        'tax_amount'    => 'decimal:2',
        'total'         => 'decimal:2',
    ];

    public function supplier()   { return $this->belongsTo(Supplier::class); }
    public function warehouse()  { return $this->belongsTo(Warehouse::class); }
    public function createdBy()  { return $this->belongsTo(User::class, 'created_by'); }
    public function items()      { return $this->hasMany(PurchaseOrderItem::class); }

    public function recalculateTotals(): void
    {
        $subtotal   = $this->items()->sum('total');
        $taxAmount  = round($subtotal * ($this->tax_rate / 100), 2);
        $this->update([
            'subtotal'   => $subtotal,
            'tax_amount' => $taxAmount,
            'total'      => $subtotal + $taxAmount,
        ]);
    }

    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'borrador'   => 'Borrador',
            'enviada'    => 'Enviada',
            'confirmada' => 'Confirmada',
            'recibida'   => 'Recibida',
            'cancelada'  => 'Cancelada',
            default      => $this->status,
        };
    }
}
