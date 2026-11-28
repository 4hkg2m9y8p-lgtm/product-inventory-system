<?php

namespace App\Http\Controllers;

use App\Models\Location;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class LocationController extends Controller
{
    public function index()
    {
        return Inertia::render('locations/index', [
            'locations' => Location::withCount('products')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request)
    {
        Location::create($this->validated($request));

        return redirect('/locations');
    }

    public function update(Request $request, Location $location)
    {
        $location->update($this->validated($request, $location));

        return back();
    }

    public function destroy(Location $location)
    {
        $location->delete();

        return redirect('/locations');
    }

    private function validated(Request $request, ?Location $location = null): array
    {
        return $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                'regex:/\S/',
                Rule::unique('locations', 'name')->ignore($location?->id)->whereNull('deleted_at'),
            ],
            'code' => [
                'nullable',
                'string',
                'max:20',
                'regex:/^[A-Za-z0-9\-]+$/',
                Rule::unique('locations', 'code')->ignore($location?->id)->whereNull('deleted_at'),
            ],
            'description' => ['nullable', 'string', 'max:1000'],
        ], [
            'code.regex'    => 'Code may only contain letters, numbers and dashes (e.g. A-01).',
            'code.unique'   => 'This location code is already used.',
            'name.required' => 'Location name is required and cannot be only spaces.',
            'name.regex'    => 'Location name cannot be only spaces.',
            'name.unique'   => 'This location already exists.',
        ]);
    }
}
