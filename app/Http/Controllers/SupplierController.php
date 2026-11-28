<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class SupplierController extends Controller
{
    public function index()
    {
        return Inertia::render('suppliers/index', [
            'suppliers' => Supplier::withCount('products')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request)
    {
        Supplier::create($this->validated($request));

        return redirect('/suppliers');
    }

    public function update(Request $request, Supplier $supplier)
    {
        $supplier->update($this->validated($request, $supplier));

        return back();
    }

    public function destroy(Supplier $supplier)
    {
        $supplier->delete();

        return redirect('/suppliers');
    }

    private function validated(Request $request, ?Supplier $supplier = null): array
    {
        return $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                'regex:/\S/',
                Rule::unique('suppliers', 'name')->ignore($supplier?->id)->whereNull('deleted_at'),
            ],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'email'          => ['nullable', 'email', 'max:255'],
            'phone'          => ['nullable', 'string', 'max:50'],
            'address'        => ['nullable', 'string', 'max:1000'],
            'notes'          => ['nullable', 'string', 'max:1000'],
        ], [
            'name.required' => 'Supplier name is required and cannot be only spaces.',
            'name.regex'    => 'Supplier name cannot be only spaces.',
            'name.unique'   => 'This supplier already exists.',
            'email.email'   => 'Please enter a valid email address.',
        ]);
    }
}
