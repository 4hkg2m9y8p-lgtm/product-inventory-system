<?php

/*
 * Inventory tests. They run on a separate in-memory database
 * (see phpunit.xml), so your real data is never touched.
 *
 * Run with:  php artisan test
 */

use App\Models\Category;
use App\Models\Location;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\SampleDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

function admin(): User
{
    return User::factory()->create(['role' => 'admin']);
}

function customer(): User
{
    return User::factory()->create(['role' => 'customer']);
}

function validProduct(array $overrides = []): array
{
    return array_merge([
        'name'        => 'Test Rice',
        'sku'         => 'TST-001',
        'category_id' => Category::firstOrCreate(['name' => 'Test Cat'])->id,
        'price'       => '2.50',
        'stock'       => '10',
    ], $overrides);
}

/* ---------------- Who can open what ---------------- */

test('guests and customers cannot open admin pages', function (string $url) {
    $this->get($url)->assertRedirect('/login');
    $this->actingAs(customer())->get($url)->assertForbidden();
})->with(['/summary', '/suppliers', '/locations']);

test('customers cannot change data even by sending requests directly', function () {
    $user = customer();
    $product = Product::create(validProduct());
    $supplier = Supplier::create(['name' => 'S1']);

    $this->actingAs($user)->post('/products', validProduct(['sku' => 'X-1']))->assertForbidden();
    $this->actingAs($user)->put("/products/{$product->id}", validProduct())->assertForbidden();
    $this->actingAs($user)->delete("/products/{$product->id}")->assertForbidden();
    $this->actingAs($user)->post('/suppliers', ['name' => 'Hack'])->assertForbidden();
    $this->actingAs($user)->delete("/suppliers/{$supplier->id}")->assertForbidden();
    $this->actingAs($user)->post('/locations', ['name' => 'Hack'])->assertForbidden();
    $this->actingAs($user)->post('/categories', ['name' => 'Hack'])->assertForbidden();

    expect(Product::count())->toBe(1)
        ->and(Supplier::count())->toBe(1);
});

test('admin can open every page', function (string $url) {
    $this->seed(SampleDataSeeder::class);

    $this->actingAs(admin())->get($url)->assertOk();
})->with(['/', '/summary', '/products', '/categories', '/suppliers', '/locations']);

test('customer can browse products and categories', function () {
    $this->seed(SampleDataSeeder::class);
    $user = customer();

    $this->actingAs($user)->get('/products')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('products/browse'));
    $this->actingAs($user)->get('/categories')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('categories/browse'));
    $this->actingAs($user)->get('/categories/'.Category::first()->id)->assertOk();
});

/* ---------------- Private data never reaches customers ---------------- */

test('customer product page never contains supplier, location, cost or barcode data', function () {
    $this->seed(SampleDataSeeder::class);

    $html = $this->actingAs(customer())->get('/products')->getContent();

    foreach (['supplier', 'location', 'cost_price', 'barcode', 'Mekong Fresh Foods', 'Cold Room'] as $secret) {
        expect(str_contains($html, $secret))->toBeFalse("Customer page leaked: {$secret}");
    }
});

test('category page for customers never contains supplier data', function () {
    $this->seed(SampleDataSeeder::class);
    $category = Category::where('name', 'Beverages')->first();

    $html = $this->actingAs(customer())->get("/categories/{$category->id}")->getContent();

    expect(str_contains($html, 'supplier'))->toBeFalse()
        ->and(str_contains($html, 'cost_price'))->toBeFalse();
});

/* ---------------- Product validation (old rules still work) ---------------- */

test('product validation rules and messages', function (array $override, string $field, string $message) {
    $this->actingAs(admin())
        ->post('/products', validProduct($override))
        ->assertSessionHasErrors([$field => $message]);
})->with([
    'blank name'          => [['name' => '   '], 'name', 'Name is required and cannot be only spaces.'],
    'blank sku'           => [['sku' => '   '], 'sku', 'SKU is required and cannot be only spaces.'],
    'price zero'          => [['price' => '0'], 'price', 'Price must be greater than 0.'],
    'price negative'      => [['price' => '-1'], 'price', 'Price must be greater than 0.'],
    'stock decimal'       => [['stock' => '1.5'], 'stock', 'Stock must be a whole number.'],
    'stock negative'      => [['stock' => '-1'], 'stock', 'Stock cannot be negative.'],
    'no category'         => [['category_id' => ''], 'category_id', 'Please choose a category.'],
    'bad unit'            => [['unit' => 'tonnes'], 'unit', 'Please choose a unit from the list.'],
    'negative cost'       => [['cost_price' => '-2'], 'cost_price', 'Cost price cannot be negative.'],
    'bad barcode'         => [['barcode' => 'ab cd!'], 'barcode', 'Barcode may only contain letters, numbers and dashes.'],
    'bad expiry'          => [['expiry_date' => 'not-a-date'], 'expiry_date', 'Expiry date must be a valid date.'],
    'unknown supplier'    => [['supplier_id' => 9999], 'supplier_id', 'That supplier does not exist or was deleted.'],
]);

test('sku and barcode must be unique', function () {
    $admin = admin();
    Product::create(validProduct(['barcode' => '123']));

    $this->actingAs($admin)->post('/products', validProduct(['barcode' => '999']))
        ->assertSessionHasErrors(['sku' => 'This SKU is already used by another product.']);
    $this->actingAs($admin)->post('/products', validProduct(['sku' => 'NEW-1', 'barcode' => '123']))
        ->assertSessionHasErrors(['barcode' => 'This barcode is already used by another product.']);
});

test('admin can add, edit and delete a product with all new fields', function () {
    $admin = admin();
    $supplier = Supplier::create(['name' => 'Sup']);
    $location = Location::create(['name' => 'Shelf', 'code' => 'A-01']);

    $this->actingAs($admin)->post('/products', validProduct([
        'barcode'     => '8850001',
        'description' => 'Nice rice',
        'supplier_id' => $supplier->id,
        'location_id' => $location->id,
        'unit'        => 'bag',
        'cost_price'  => '1.20',
        'expiry_date' => '2030-01-31',
    ]))->assertRedirect('/products');

    $product = Product::firstWhere('sku', 'TST-001');
    expect($product->unit)->toBe('bag')
        ->and($product->cost_price)->toBe('1.20')
        ->and($product->expiry_date->toDateString())->toBe('2030-01-31');

    // Editing with an empty unit falls back to "pcs"
    $this->actingAs($admin)->put("/products/{$product->id}", validProduct(['name' => 'Renamed', 'unit' => '']))
        ->assertSessionHasNoErrors();
    expect($product->fresh()->name)->toBe('Renamed')
        ->and($product->fresh()->unit)->toBe('pcs');

    $this->actingAs($admin)->delete("/products/{$product->id}");
    expect(Product::count())->toBe(0);
});

/* ---------------- Suppliers & locations ---------------- */

test('deleting a supplier keeps its products and they show as deleted supplier', function () {
    $admin = admin();
    $supplier = Supplier::create(['name' => 'Gone Ltd']);
    $product = Product::create(validProduct(['supplier_id' => $supplier->id]));

    $this->actingAs($admin)->delete("/suppliers/{$supplier->id}")->assertRedirect('/suppliers');

    $product->refresh();
    expect($product->exists)->toBeTrue()
        ->and($product->supplier_id)->toBe($supplier->id)   // link kept
        ->and($product->supplier)->toBeNull();               // but supplier is gone -> "Unknown / deleted"

    // A deleted supplier cannot be picked for a product any more
    $this->actingAs($admin)->put("/products/{$product->id}", validProduct(['supplier_id' => $supplier->id]))
        ->assertSessionHasErrors('supplier_id');
});

test('supplier and location names are unique, but a deleted name can be reused', function () {
    $admin = admin();

    $this->actingAs($admin)->post('/suppliers', ['name' => 'Acme']);
    $this->actingAs($admin)->post('/suppliers', ['name' => 'Acme'])
        ->assertSessionHasErrors(['name' => 'This supplier already exists.']);

    Supplier::firstWhere('name', 'Acme')->delete();
    $this->actingAs($admin)->post('/suppliers', ['name' => 'Acme'])->assertSessionHasNoErrors();

    $this->actingAs($admin)->post('/locations', ['name' => 'Shelf 1', 'code' => 'A-01']);
    $this->actingAs($admin)->post('/locations', ['name' => 'Shelf 2', 'code' => 'A-01'])
        ->assertSessionHasErrors(['code' => 'This location code is already used.']);
    $this->actingAs($admin)->post('/locations', ['name' => '  '])
        ->assertSessionHasErrors('name');
});

test('supplier email must be valid', function () {
    $this->actingAs(admin())->post('/suppliers', ['name' => 'Bad Mail', 'email' => 'nope'])
        ->assertSessionHasErrors(['email' => 'Please enter a valid email address.']);
});

/* ---------------- Categories (old rule) ---------------- */

test('deleting a category sets its products to uncategorized', function () {
    $product = Product::create(validProduct());
    $category = $product->category;

    $this->actingAs(admin())->delete("/categories/{$category->id}");

    expect($product->fresh()->category_id)->toBeNull();
});

/* ---------------- Search, filters, sorting, pages ---------------- */

test('admin search, filters, sorting and pagination', function () {
    $this->seed(SampleDataSeeder::class);
    $admin = admin();
    $total = Product::count();

    // 20 per page
    $this->actingAs($admin)->get('/products')->assertInertia(fn (Assert $p) => $p
        ->component('products/index')
        ->has('products.data', 20)
        ->where('products.total', $total));

    // search by SKU, name, category, barcode
    $this->actingAs($admin)->get('/products?search=RIC-001')
        ->assertInertia(fn (Assert $p) => $p->where('products.total', 1));
    $this->actingAs($admin)->get('/products?search=Seafood')
        ->assertInertia(fn (Assert $p) => $p->where('products.total', Product::whereHas('category', fn ($q) => $q->where('name', 'Seafood'))->count()));
    $barcode = Product::firstWhere('sku', 'BEV-001')->barcode;
    $this->actingAs($admin)->get("/products?search={$barcode}")
        ->assertInertia(fn (Assert $p) => $p->where('products.total', 1));

    // status filters match the rules: out = 0, low = 1..5
    $this->actingAs($admin)->get('/products?status=out')
        ->assertInertia(fn (Assert $p) => $p->where('products.total', Product::where('stock', 0)->count()));
    $this->actingAs($admin)->get('/products?status=low')
        ->assertInertia(fn (Assert $p) => $p->where('products.total', Product::whereBetween('stock', [1, Product::LOW_STOCK_THRESHOLD])->count()));

    // "no supplier" includes the deleted supplier's products
    $this->actingAs($admin)->get('/products?supplier=none')
        ->assertInertia(fn (Assert $p) => $p->where('products.total', Product::doesntHave('supplier')->count()));

    // sort by price ascending: first item is the cheapest
    $cheapest = Product::orderBy('price')->orderBy('id')->first();
    $this->actingAs($admin)->get('/products?sort=price&dir=asc')
        ->assertInertia(fn (Assert $p) => $p->where('products.data.0.id', $cheapest->id));

    // an unknown sort column is ignored instead of crashing
    $this->actingAs($admin)->get('/products?sort=password&dir=asc')->assertOk();
});

test('customer search and category filter', function () {
    $this->seed(SampleDataSeeder::class);
    $category = Category::where('name', 'Dairy')->first();

    $this->actingAs(customer())->get("/products?category={$category->id}")
        ->assertInertia(fn (Assert $p) => $p->has('products', $category->products()->count()));
    $this->actingAs(customer())->get('/products?search=Jasmine')
        ->assertInertia(fn (Assert $p) => $p->has('products', 2));
});

/* ---------------- Summary numbers ---------------- */

test('summary numbers are correct', function () {
    $this->seed(SampleDataSeeder::class);

    $this->actingAs(admin())->get('/summary')->assertInertia(fn (Assert $p) => $p
        ->component('summary')
        ->where('totalProducts', Product::count())
        ->where('totalSuppliers', 5)          // 6 seeded, 1 deleted
        ->where('totalLocations', 6)
        ->where('outOfStockCount', Product::where('stock', 0)->count())
        ->where('lowStockCount', Product::whereBetween('stock', [1, 5])->count())
        ->where('noSupplierCount', Product::doesntHave('supplier')->count())
        ->where('expiredCount', 1)
        ->where('totalUnits', (int) Product::sum('stock')));
});

test('sample data seeder can run twice without duplicates', function () {
    $this->seed(SampleDataSeeder::class);
    $this->seed(SampleDataSeeder::class);

    expect(Product::count())->toBe(60)
        ->and(Category::count())->toBe(8)
        ->and(Supplier::withTrashed()->count())->toBe(6)
        ->and(User::where('email', 'like', '%@example.com')->count())->toBe(3);
});
