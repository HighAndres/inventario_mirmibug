<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttributeDefinition extends Model
{
    protected $fillable = [
        'category_id', 'name', 'key', 'type',
        'options', 'unit', 'is_required', 'is_filterable', 'sort_order',
    ];

    protected $casts = [
        'options'       => 'array',
        'is_required'   => 'boolean',
        'is_filterable' => 'boolean',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}
