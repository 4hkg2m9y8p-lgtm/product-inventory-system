<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $page = $this->isAdmin($request) ? 'categories/index' : 'categories/browse';

        return Inertia::render($page, [
            'categories' => Category::withCount('products')
                ->withSum('products as units_sum', 'stock')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function show(Category $category)
    {
        return Inertia::render('categories/show', [
            'category'          => $category->only(['id', 'name', 'description']),
            'products'          => $category->products()
                ->orderBy('name')
                ->get(['id', 'name', 'sku', 'description', 'unit', 'price', 'stock']),
            'lowStockThreshold' => Product::LOW_STOCK_THRESHOLD,
        ]);
    }

    public function store(Request $request)
    {
        Category::create($this->validated($request));

        return redirect('/categories');
    }

    public function update(Request $request, Category $category)
    {
        $category->update($this->validated($request, $category));

        return back();
    }

    public function destroy(Category $category)
    {
        $category->products()->update(['category_id' => null]);
        $category->delete();

        return redirect('/categories');
    }

    private function validated(Request $request, ?Category $category = null): array
    {
        return $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                'regex:/\S/',
                Rule::unique('categories', 'name')->ignore($category?->id),
            ],
            'description' => ['nullable', 'string', 'max:1000'],
        ], [
            'name.required' => 'Category name is required and cannot be only spaces.',
            'name.regex'    => 'Category name cannot be only spaces.',
            'name.unique'   => 'This category already exists.',
        ]);
    }
}
