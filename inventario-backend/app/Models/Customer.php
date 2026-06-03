<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'code', 'rfc', 'contact_name', 'email', 'phone',
        'address', 'city', 'country', 'credit_days', 'credit_limit',
        'currency', 'notes', 'is_active',
    ];

    protected $casts = [
        'is_active'    => 'boolean',
        'credit_limit' => 'decimal:2',
        'credit_days'  => 'integer',
    ];

    /* ── Relations ── */
    public function saleOrders(): HasMany
    {
        return $this->hasMany(SaleOrder::class);
    }

    /* ── Auto-generate code ── */
    protected static function booted(): void
    {
        static::creating(function (Customer $customer) {
            if (empty($customer->code)) {
                $last = static::withTrashed()->count();
                $customer->code = 'CLI-' . str_pad($last + 1, 4, '0', STR_PAD_LEFT);
            }
        });
    }
}
