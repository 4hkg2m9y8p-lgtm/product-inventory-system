<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    public const LOW_STOCK_THRESHOLD = 5;

    // A product counts as "expiring soon" this many days before its expiry date.
    public const EXPIRY_WARNING_DAYS = 30;

    // Units a product can be counted in (shown in the form dropdown).
    public const UNITS = ['pcs', 'box', 'pack', 'bottle', 'can', 'bag', 'kg', 'g', 'l', 'ml'];

    protected $fillable = [
        'name',
        'sku',
        'barcode',
        'description',
        'category_id',
        'supplier_id',
        'location_id',
        'unit',
        'cost_price',
        'price',
        'stock',
        'expiry_date',
    ];

    protected function casts(): array
    {
        return [
            'price'       => 'decimal:2',
            'cost_price'  => 'decimal:2',
            'stock'       => 'integer',
            'expiry_date' => 'date:Y-m-d',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    // Returns null when the supplier was (soft) deleted, so the page can show
    // "Unknown / deleted supplier" while supplier_id is still filled in.
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }
}
