<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Location;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Fills every table with realistic test data.
 * Safe to run more than once: rows are matched by name / SKU / email,
 * so a second run updates them instead of making duplicates.
 *
 * Run with:  php artisan db:seed --class=SampleDataSeeder
 */
class SampleDataSeeder extends Seeder
{
    public function run(): void
    {
        $categories = $this->categories();
        $suppliers = $this->suppliers();
        $locations = $this->locations();

        $this->products($categories, $suppliers, $locations);
        $this->customers();

        // One supplier is deleted on purpose, so its products show
        // "Unknown / deleted supplier" (tests that rule).
        $suppliers['OLD']->delete();
    }

    /** @return array<string, Category> */
    private function categories(): array
    {
        $rows = [
            'BEV' => ['Beverages', 'Soft drinks, water, juice, coffee and tea.'],
            'CAN' => ['Canned Food', 'Long-life canned meat, fish, fruit and vegetables.'],
            'SEA' => ['Seafood', 'Fresh and frozen fish, shrimp and squid.'],
            'SNK' => ['Snacks', 'Chips, biscuits, crackers and sweets.'],
            'DAI' => ['Dairy', 'Milk, yogurt, cheese and butter. Keep cold.'],
            'RIC' => ['Rice & Grains', 'Rice, noodles, flour and beans.'],
            'HOU' => ['Household', 'Cleaning supplies, tissue and kitchen items.'],
            'PER' => ['Personal Care', 'Soap, shampoo, toothpaste and skin care.'],
        ];

        $out = [];
        foreach ($rows as $key => [$name, $description]) {
            $out[$key] = Category::updateOrCreate(['name' => $name], ['description' => $description]);
        }

        return $out;
    }

    /** @return array<string, Supplier> */
    private function suppliers(): array
    {
        $rows = [
            'MEK' => ['Mekong Fresh Foods Co.', 'Sok Dara', 'orders@mekongfresh.example.com', '012 345 101', 'No. 12, Street 271, Phnom Penh', 'Delivers fresh stock every Monday and Thursday.'],
            'ANG' => ['Angkor Beverage Supply', 'Chan Sophea', 'sales@angkorbev.example.com', '015 678 202', 'National Road 6, Siem Reap', 'Minimum order 20 boxes.'],
            'TON' => ['Tonle Sap Seafood Ltd.', 'Lim Visal', 'visal@tonlesea.example.com', '017 222 303', 'Kampong Chhnang Fish Market', 'Frozen goods arrive in cold trucks. Check temperature on arrival.'],
            'KHM' => ['Khmer Home Essentials', 'Keo Malis', 'malis@khmerhome.example.com', '010 909 404', 'Toul Kork, Phnom Penh', null],
            'GLD' => ['Golden Grain Trading', 'Heng Rithy', 'rithy@goldengrain.example.com', '011 456 505', 'Battambang Rice Mill Road', 'Pays 30 days after delivery.'],
            'OLD' => ['Old Harbor Traders', 'Meas Bopha', 'info@oldharbor.example.com', '016 111 606', 'Sihanoukville Port Area', 'Stopped working with us. Kept for history.'],
        ];

        $out = [];
        foreach ($rows as $key => [$name, $contact, $email, $phone, $address, $notes]) {
            $supplier = Supplier::withTrashed()->updateOrCreate(
                ['name' => $name],
                ['contact_person' => $contact, 'email' => $email, 'phone' => $phone, 'address' => $address, 'notes' => $notes],
            );
            $supplier->restore(); // so a second run can attach products again
            $out[$key] = $supplier;
        }

        return $out;
    }

    /** @return array<string, Location> */
    private function locations(): array
    {
        $rows = [
            'A1' => ['A-01', 'Dry Goods Aisle', 'Rice, noodles, snacks and other dry food.'],
            'A2' => ['A-02', 'Canned Goods Shelf', 'Tall shelf next to the dry goods aisle.'],
            'B1' => ['B-01', 'Cold Room', 'Kept at 2-6 °C. Dairy and drinks.'],
            'B2' => ['B-02', 'Freezer', 'Kept below -18 °C. Frozen seafood.'],
            'C1' => ['C-01', 'Household Aisle', 'Cleaning and personal care products.'],
            'W1' => ['W-01', 'Back Warehouse', 'Extra boxes waiting to go on the shelves.'],
        ];

        $out = [];
        foreach ($rows as $key => [$code, $name, $description]) {
            $location = Location::withTrashed()->updateOrCreate(
                ['name' => $name],
                ['code' => $code, 'description' => $description],
            );
            $location->restore();
            $out[$key] = $location;
        }

        return $out;
    }

    /**
     * Columns: name, sku, category, supplier, location, unit, cost, price, stock, expires in N days (null = never), description
     * The mix covers every case: in stock, low stock (1-5), out of stock (0),
     * expiring soon, already expired, no supplier, no location, deleted supplier.
     */
    private function products(array $c, array $s, array $l): void
    {
        $rows = [
            // Beverages
            ['Mineral Water 500ml', 'BEV-001', 'BEV', 'ANG', 'B1', 'bottle', 0.15, 0.30, 240, 365, 'Natural mineral water, 500 ml bottle.'],
            ['Mineral Water 1.5L', 'BEV-002', 'BEV', 'ANG', 'B1', 'bottle', 0.35, 0.60, 120, 365, 'Family size mineral water.'],
            ['Cola Soft Drink 330ml', 'BEV-003', 'BEV', 'ANG', 'B1', 'can', 0.30, 0.55, 180, 240, 'Classic cola in a 330 ml can.'],
            ['Orange Juice 1L', 'BEV-004', 'BEV', 'ANG', 'B1', 'bottle', 1.10, 1.90, 4, 12, '100% orange juice, keep cold after opening.'],
            ['Iced Coffee 250ml', 'BEV-005', 'BEV', 'MEK', 'B1', 'can', 0.40, 0.80, 96, 150, 'Ready-to-drink Khmer style iced coffee.'],
            ['Green Tea Bags (25)', 'BEV-006', 'BEV', 'MEK', 'A1', 'box', 0.90, 1.75, 35, 400, 'Box of 25 green tea bags.'],
            ['Coconut Water 350ml', 'BEV-007', 'BEV', 'MEK', 'B1', 'can', 0.45, 0.90, 0, 90, 'Young coconut water, no sugar added.'],
            ['Energy Drink 250ml', 'BEV-008', 'BEV', 'OLD', 'B1', 'can', 0.35, 0.70, 60, 200, 'Energy drink with vitamin B.'],

            // Canned Food
            ['Sardines in Tomato Sauce 155g', 'CAN-001', 'CAN', 'TON', 'A2', 'can', 0.55, 1.00, 150, 720, 'Sardines in rich tomato sauce.'],
            ['Tuna Chunks in Oil 185g', 'CAN-002', 'CAN', 'TON', 'A2', 'can', 1.00, 1.80, 85, 900, 'Tuna chunks in vegetable oil.'],
            ['Mackerel in Brine 425g', 'CAN-003', 'CAN', 'TON', 'A2', 'can', 1.20, 2.10, 3, 600, 'Large can, good for family meals.'],
            ['Sweet Corn 400g', 'CAN-004', 'CAN', 'MEK', 'A2', 'can', 0.60, 1.10, 70, 500, 'Golden sweet corn kernels.'],
            ['Pineapple Slices 565g', 'CAN-005', 'CAN', 'MEK', 'A2', 'can', 0.85, 1.50, 42, 540, 'Pineapple slices in light syrup.'],
            ['Luncheon Meat 340g', 'CAN-006', 'CAN', 'OLD', 'A2', 'can', 1.40, 2.50, 25, 700, 'Pork luncheon meat.'],
            ['Baked Beans 415g', 'CAN-007', 'CAN', null, 'A2', 'can', 0.70, 1.25, 0, 480, 'Beans in tomato sauce.'],
            ['Coconut Milk 400ml', 'CAN-008', 'CAN', 'MEK', 'A2', 'can', 0.65, 1.20, 110, 420, 'For curry and desserts.'],

            // Seafood
            ['Frozen Tiger Prawns 500g', 'SEA-001', 'SEA', 'TON', 'B2', 'pack', 4.50, 7.90, 30, 120, 'Large peeled tiger prawns.'],
            ['Frozen Squid Rings 400g', 'SEA-002', 'SEA', 'TON', 'B2', 'pack', 2.80, 4.90, 2, 100, 'Cleaned squid rings, ready to fry.'],
            ['Fresh Tilapia Fillet', 'SEA-003', 'SEA', 'TON', 'B1', 'kg', 3.20, 5.50, 12, 3, 'Fresh fillet, sell within 3 days.'],
            ['Dried Fish (Trey Ngiet)', 'SEA-004', 'SEA', 'MEK', 'A1', 'pack', 2.00, 3.75, 40, 180, 'Traditional Khmer sun-dried fish.'],
            ['Prahok (Fermented Fish) 500g', 'SEA-005', 'SEA', 'MEK', 'A1', 'bag', 1.50, 2.90, 55, 365, 'Classic Khmer fermented fish paste.'],
            ['Frozen Fish Balls 1kg', 'SEA-006', 'SEA', 'OLD', 'B2', 'bag', 2.40, 4.20, 0, 150, 'For noodle soup and hot pot.'],
            ['Crab Sticks 250g', 'SEA-007', 'SEA', 'TON', 'B2', 'pack', 1.10, 2.00, 48, 6, 'Imitation crab sticks.'],

            // Snacks
            ['Potato Chips Original 75g', 'SNK-001', 'SNK', 'KHM', 'A1', 'bag', 0.50, 1.00, 130, 210, 'Lightly salted potato chips.'],
            ['Shrimp Crackers 100g', 'SNK-002', 'SNK', 'MEK', 'A1', 'bag', 0.45, 0.90, 95, 180, 'Crispy shrimp-flavoured crackers.'],
            ['Chocolate Wafer Bar', 'SNK-003', 'SNK', 'KHM', 'A1', 'pcs', 0.25, 0.50, 5, 160, 'Chocolate-coated wafer.'],
            ['Butter Cookies Tin 400g', 'SNK-004', 'SNK', 'KHM', 'A1', 'box', 2.50, 4.50, 22, 300, 'Gift tin of butter cookies.'],
            ['Roasted Peanuts 200g', 'SNK-005', 'SNK', null, 'A1', 'bag', 0.60, 1.20, 64, 120, 'Salted roasted peanuts.'],
            ['Dried Mango Slices 100g', 'SNK-006', 'SNK', 'MEK', 'A1', 'pack', 1.20, 2.25, 1, 200, 'Sweet dried Cambodian mango.'],
            ['Rice Crackers 150g', 'SNK-007', 'SNK', 'GLD', 'A1', 'bag', 0.70, 1.30, 88, 250, 'Light and crunchy rice crackers.'],
            ['Instant Noodle Cup', 'SNK-008', 'SNK', 'GLD', null, 'pcs', 0.30, 0.60, 200, 330, 'Spicy chicken flavour cup noodles.'],

            // Dairy
            ['Fresh Milk 1L', 'DAI-001', 'DAI', 'MEK', 'B1', 'bottle', 1.10, 1.80, 40, 7, 'Pasteurised fresh milk. Keep cold.'],
            ['UHT Milk Chocolate 180ml', 'DAI-002', 'DAI', 'MEK', 'A1', 'pack', 0.30, 0.55, 300, 180, 'Long-life chocolate milk.'],
            ['Plain Yogurt 500g', 'DAI-003', 'DAI', 'MEK', 'B1', 'pcs', 0.90, 1.60, 18, 14, 'Natural set yogurt.'],
            ['Cheddar Cheese Slices', 'DAI-004', 'DAI', null, 'B1', 'pack', 1.80, 3.20, 0, 45, '12 individually wrapped slices.'],
            ['Salted Butter 227g', 'DAI-005', 'DAI', 'MEK', 'B1', 'pcs', 2.00, 3.50, 9, 90, 'Salted butter block.'],
            ['Sweetened Condensed Milk', 'DAI-006', 'DAI', 'MEK', 'A2', 'can', 0.70, 1.30, 145, 540, 'For coffee and desserts.'],
            ['Drinking Yogurt 100ml (4)', 'DAI-007', 'DAI', 'MEK', 'B1', 'pack', 0.60, 1.10, 3, -2, 'Pack of 4 cultured milk drinks. EXPIRED: remove from shelf.'],

            // Rice & Grains
            ['Jasmine Rice 5kg', 'RIC-001', 'RIC', 'GLD', 'W1', 'bag', 4.20, 6.50, 75, 365, 'Premium Cambodian fragrant jasmine rice.'],
            ['Jasmine Rice 25kg', 'RIC-002', 'RIC', 'GLD', 'W1', 'bag', 19.00, 27.00, 14, 365, 'Restaurant size bag.'],
            ['Sticky Rice 2kg', 'RIC-003', 'RIC', 'GLD', 'A1', 'bag', 2.00, 3.20, 26, 300, 'Glutinous rice for desserts and num ansorm.'],
            ['Rice Noodles (Kuy Teav) 500g', 'RIC-004', 'RIC', 'GLD', 'A1', 'pack', 0.80, 1.40, 60, 270, 'Flat rice noodles for kuy teav soup.'],
            ['Wheat Flour 1kg', 'RIC-005', 'RIC', 'KHM', 'A1', 'bag', 0.90, 1.50, 4, 240, 'All-purpose flour.'],
            ['Mung Beans 500g', 'RIC-006', 'RIC', 'GLD', 'A1', 'bag', 0.75, 1.30, 38, 300, 'Split yellow mung beans.'],
            ['Brown Rice 2kg', 'RIC-007', 'RIC', 'OLD', 'A1', 'bag', 2.30, 3.90, 11, 330, 'Whole grain brown rice.'],

            // Household
            ['Dish Soap Lemon 750ml', 'HOU-001', 'HOU', 'KHM', 'C1', 'bottle', 0.90, 1.70, 52, null, 'Lemon scented dishwashing liquid.'],
            ['Laundry Powder 3kg', 'HOU-002', 'HOU', 'KHM', 'C1', 'bag', 3.50, 5.90, 20, null, 'For hand and machine wash.'],
            ['Toilet Tissue (10 rolls)', 'HOU-003', 'HOU', 'KHM', 'W1', 'pack', 2.10, 3.50, 33, null, '3-ply soft toilet tissue.'],
            ['Floor Cleaner 1L', 'HOU-004', 'HOU', 'KHM', 'C1', 'bottle', 1.30, 2.40, 0, null, 'Pine scented floor cleaner.'],
            ['Garbage Bags Large (30)', 'HOU-005', 'HOU', null, 'C1', 'pack', 1.00, 1.90, 45, null, 'Strong black garbage bags.'],
            ['Mosquito Coils (10)', 'HOU-006', 'HOU', 'KHM', 'C1', 'box', 0.60, 1.20, 2, null, 'Long-lasting mosquito coils.'],
            ['Kitchen Sponges (5)', 'HOU-007', 'HOU', 'KHM', null, 'pack', 0.50, 1.00, 70, null, 'Scrub sponges for dishes.'],

            // Personal Care
            ['Bath Soap Bar 90g', 'PER-001', 'PER', 'KHM', 'C1', 'pcs', 0.35, 0.70, 160, null, 'Moisturising bath soap.'],
            ['Shampoo 400ml', 'PER-002', 'PER', 'KHM', 'C1', 'bottle', 2.20, 3.90, 28, null, 'Anti-dandruff shampoo.'],
            ['Toothpaste 160g', 'PER-003', 'PER', 'KHM', 'C1', 'pcs', 0.90, 1.60, 5, null, 'Fluoride toothpaste, mint flavour.'],
            ['Toothbrush Soft', 'PER-004', 'PER', 'KHM', 'C1', 'pcs', 0.30, 0.75, 90, null, 'Soft bristle toothbrush.'],
            ['Sunscreen SPF50 50ml', 'PER-005', 'PER', null, 'C1', 'bottle', 3.80, 6.50, 15, 25, 'Water-resistant sunscreen.'],
            ['Hand Sanitizer 500ml', 'PER-006', 'PER', 'OLD', 'C1', 'bottle', 1.50, 2.80, 0, 400, '70% alcohol hand gel.'],
            ['Body Lotion 200ml', 'PER-007', 'PER', 'KHM', 'C1', 'bottle', 2.00, 3.60, 19, 500, 'Light daily body lotion.'],
            ['Cotton Buds (200)', 'PER-008', 'PER', 'KHM', null, 'box', 0.40, 0.90, 66, null, 'Paper stem cotton buds.'],
        ];

        foreach ($rows as $i => [$name, $sku, $cat, $sup, $loc, $unit, $cost, $price, $stock, $expiresIn, $description]) {
            Product::updateOrCreate(['sku' => $sku], [
                'name'        => $name,
                // Fake 13-digit barcode, unique per row (885 = Cambodia prefix style)
                'barcode'     => '885'.str_pad((string) (1000000 + $i), 10, '0', STR_PAD_LEFT),
                'description' => $description,
                'category_id' => $c[$cat]->id,
                'supplier_id' => $sup ? $s[$sup]->id : null,
                'location_id' => $loc ? $l[$loc]->id : null,
                'unit'        => $unit,
                'cost_price'  => $cost,
                'price'       => $price,
                'stock'       => $stock,
                'expiry_date' => $expiresIn === null ? null : now()->addDays($expiresIn)->toDateString(),
            ]);
        }
    }

    private function customers(): void
    {
        $rows = [
            ['Sokha Chea', 'sokha@example.com'],
            ['Dara Pich', 'dara@example.com'],
            ['Nita Long', 'nita@example.com'],
        ];

        foreach ($rows as [$name, $email]) {
            User::updateOrCreate(['email' => $email], [
                'name'     => $name,
                'password' => 'password123', // hashed automatically by the User model
                // role is left out on purpose: the database default is 'customer'
            ]);
        }
    }
}
