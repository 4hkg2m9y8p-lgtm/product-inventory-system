<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Location;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProductController extends Controller
{
    private const PER_PAGE = 20;

    private const SORTABLE = ['name', 'sku', 'price', 'stock', 'expiry_date', 'created_at'];

    public function index(Request $request)
    {
        $search = trim((string) $request->query('search', ''));
        $categoryId = (string) $request->query('category', '');

        if (! $this->isAdmin($request)) {
            return $this->browse($search, $categoryId);
        }

        $filters = [
            'search'   => $search,
            'category' => $categoryId,
            'supplier' => (string) $request->query('supplier', ''),
            'location' => (string) $request->query('location', ''),
            'status'   => (string) $request->query('status', ''),
            'sort'     => in_array($request->query('sort'), self::SORTABLE, true) ? $request->query('sort') : 'created_at',
            'dir'      => $request->query('dir') === 'asc' ? 'asc' : 'desc',
        ];

        $products = Product::with(['category', 'supplier', 'location'])
            ->tap(fn (Builder $q) => $this->applySearch($q, $search, withBarcode: true))
            ->when($categoryId !== '', fn (Builder $q) => $q->where('category_id', $categoryId))
            ->when($filters['supplier'] === 'none', fn (Builder $q) => $q->doesntHave('supplier'))
            ->when(ctype_digit($filters['supplier']), fn (Builder $q) => $q->where('supplier_id', $filters['supplier']))
            ->when($filters['location'] === 'none', fn (Builder $q) => $q->doesntHave('location'))
            ->when(ctype_digit($filters['location']), fn (Builder $q) => $q->where('location_id', $filters['location']))
            ->tap(fn (Builder $q) => $this->applyStatus($q, $filters['status']))
            ->orderBy($filters['sort'], $filters['dir'])
            ->orderBy('id', $filters['dir'])
            ->paginate(self::PER_PAGE)
            ->withQueryString();

        return Inertia::render('products/index', [
            'products'          => $products,
            'categories'        => Category::orderBy('name')->get(['id', 'name']),
            'suppliers'         => Supplier::orderBy('name')->get(['id', 'name']),
            'locations'         => Location::orderBy('name')->get(['id', 'name', 'code']),
            'units'             => Product::UNITS,
            'filters'           => $filters,
            'lowStockThreshold' => Product::LOW_STOCK_THRESHOLD,
            'expiryWarningDays' => Product::EXPIRY_WARNING_DAYS,
        ]);
    }

    private function browse(string $search, string $categoryId)
    {
        $products = Product::with('category:id,name')
            ->tap(fn (Builder $q) => $this->applySearch($q, $search, withBarcode: false))
            ->when($categoryId !== '', fn (Builder $q) => $q->where('category_id', $categoryId))
            ->orderBy('name')
            ->get()
            ->map(fn (Product $p) => [
                'id'          => $p->id,
                'name'        => $p->name,
                'sku'         => $p->sku,
                'description' => $p->description,
                'unit'        => $p->unit,
                'price'       => $p->price,
                'stock'       => $p->stock,
                'category'    => $p->category?->only(['id', 'name']),
            ]);

        return Inertia::render('products/browse', [
            'products'          => $products,
            'categories'        => Category::orderBy('name')->get(['id', 'name']),
            'filters'           => ['search' => $search, 'category' => $categoryId],
            'lowStockThreshold' => Product::LOW_STOCK_THRESHOLD,
        ]);
    }

    private function applySearch(Builder $query, string $search, bool $withBarcode): void
    {
        if ($search === '') {
            return;
        }

        $query->where(function (Builder $q) use ($search, $withBarcode) {
            $q->where('name', 'like', "%{$search}%")
                ->orWhere('sku', 'like', "%{$search}%")
                ->orWhereHas('category', fn (Builder $c) => $c->where('name', 'like', "%{$search}%"));

            if ($withBarcode) {
                $q->orWhere('barcode', 'like', "%{$search}%");
            }
        });
    }

    private function applyStatus(Builder $query, string $status): void
    {
        $threshold = Product::LOW_STOCK_THRESHOLD;
        $today = now()->toDateString();

        match ($status) {
            'in'       => $query->where('stock', '>', $threshold),
            'low'      => $query->whereBetween('stock', [1, $threshold]),
            'out'      => $query->where('stock', 0),
            'expiring' => $query->whereBetween('expiry_date', [$today, now()->addDays(Product::EXPIRY_WARNING_DAYS)->toDateString()]),
            'expired'  => $query->where('expiry_date', '<', $today),
            default    => null,
        };
    }

    public function store(Request $request)
    {
        Product::create($this->validated($request));

        return redirect('/products');
    }

    public function update(Request $request, Product $product)
    {
        $product->update($this->validated($request, $product));

        return back();
    }

    public function destroy(Product $product)
    {
        $product->delete();

        return back();
    }

    private function validated(Request $request, ?Product $product = null): array
    {
        $data = $request->validate([
            'name'        => ['required', 'string', 'max:255', 'regex:/\S/'],
            'sku'         => [
                'required',
                'string',
                'max:100',
                'regex:/\S/',
                Rule::unique('products', 'sku')->ignore($product?->id),
            ],
            'barcode'     => [
                'nullable',
                'string',
                'max:64',
                'regex:/^[A-Za-z0-9\-]+$/',
                Rule::unique('products', 'barcode')->ignore($product?->id),
            ],
            'description' => ['nullable', 'string', 'max:2000'],
            'category_id' => ['required', 'exists:categories,id'],
            'supplier_id' => ['nullable', Rule::exists('suppliers', 'id')->whereNull('deleted_at')],
            'location_id' => ['nullable', Rule::exists('locations', 'id')->whereNull('deleted_at')],
            'unit'        => ['nullable', Rule::in(Product::UNITS)],
            'cost_price'  => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'price'       => ['required', 'numeric', 'gt:0', 'max:99999999.99'],
            'stock'       => ['required', 'integer', 'min:0'],
            'expiry_date' => ['nullable', 'date'],
        ], [
            'name.required'        => 'Name is required and cannot be only spaces.',
            'name.regex'           => 'Name cannot be only spaces.',
            'sku.required'         => 'SKU is required and cannot be only spaces.',
            'sku.regex'            => 'SKU cannot be only spaces.',
            'sku.unique'           => 'This SKU is already used by another product.',
            'barcode.regex'        => 'Barcode may only contain letters, numbers and dashes.',
            'barcode.unique'       => 'This barcode is already used by another product.',
            'category_id.required' => 'Please choose a category.',
            'category_id.exists'   => 'That category does not exist.',
            'supplier_id.exists'   => 'That supplier does not exist or was deleted.',
            'location_id.exists'   => 'That location does not exist or was deleted.',
            'unit.in'              => 'Please choose a unit from the list.',
            'cost_price.numeric'   => 'Cost price must be a number.',
            'cost_price.min'       => 'Cost price cannot be negative.',
            'price.required'       => 'Price is required.',
            'price.gt'             => 'Price must be greater than 0.',
            'stock.required'       => 'Stock is required.',
            'stock.integer'        => 'Stock must be a whole number.',
            'stock.min'            => 'Stock cannot be negative.',
            'expiry_date.date'     => 'Expiry date must be a valid date.',
        ]);

        $data['unit'] ??= 'pcs';

        return $data;
    }
}
