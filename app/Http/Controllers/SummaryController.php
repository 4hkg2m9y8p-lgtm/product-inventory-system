<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Location;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SummaryController extends Controller
{
    public function index()
    {
        $threshold = Product::LOW_STOCK_THRESHOLD;
        $today = now()->toDateString();
        $warnUntil = now()->addDays(Product::EXPIRY_WARNING_DAYS)->toDateString();

        $lowStock = Product::whereBetween('stock', [1, $threshold])
            ->orderBy('stock')
            ->get(['id', 'name', 'sku', 'stock']);

        $outOfStock = Product::where('stock', 0)
            ->orderBy('name')
            ->get(['id', 'name', 'sku', 'stock']);

        $expiringSoon = Product::whereBetween('expiry_date', [$today, $warnUntil])
            ->orderBy('expiry_date')
            ->get(['id', 'name', 'sku', 'stock', 'expiry_date']);

        $totalValue = (float) Product::sum(DB::raw('price * stock'));
        $costValue = (float) Product::whereNotNull('cost_price')->sum(DB::raw('cost_price * stock'));
        $saleValueWithCost = (float) Product::whereNotNull('cost_price')->sum(DB::raw('price * stock'));

        return Inertia::render('summary', [
            'totalProducts'       => Product::count(),
            'totalCategories'     => Category::count(),
            'totalSuppliers'      => Supplier::count(),
            'totalLocations'      => Location::count(),
            'noSupplierCount'     => Product::doesntHave('supplier')->count(),
            'totalUnits'          => (int) Product::sum('stock'),
            'totalCustomers'      => User::where('role', 'customer')->count(),
            'uncategorizedCount'  => Product::whereNull('category_id')->count(),
            'totalValue'          => $totalValue,
            'costValue'           => $costValue,
            'potentialProfit'     => $saleValueWithCost - $costValue,
            'lowStockCount'       => $lowStock->count(),
            'outOfStockCount'     => $outOfStock->count(),
            'expiringSoonCount'   => $expiringSoon->count(),
            'expiredCount'        => Product::where('expiry_date', '<', $today)->count(),
            'lowStockThreshold'   => $threshold,
            'expiryWarningDays'   => Product::EXPIRY_WARNING_DAYS,
            'lowStock'            => $lowStock,
            'outOfStock'          => $outOfStock,
            'expiringSoon'        => $expiringSoon,
        ]);
    }
}
