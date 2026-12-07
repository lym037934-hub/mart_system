<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ---- Users (your original code) ----
        $admin = new User([
            'name'        => 'mengly',
            'email'       => 'admin@mart.com',
            'password'    => 'password123',
            'avatar_path' => null,
        ]);
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $cashier = new User([
            'name'        => 'Test Cashier',
            'email'       => 'cashier@mart.com',
            'password'    => 'password123',
            'avatar_path' => null,
        ]);
        $cashier->role = User::ROLE_CASHIER;
        $cashier->save();

        // ---- Categories ----
        $categories = [];
        foreach ([
            'Drinks'        => 'Water, soft drinks, juice, energy drinks',
            'Snacks'        => 'Chips, biscuits, candy',
            'Instant Food'  => 'Noodles and ready-to-eat items',
            'Household'     => 'Cleaning and daily-use items',
            'Personal Care' => 'Soap, shampoo, toothpaste',
        ] as $name => $description) {
            $categories[$name] = Category::create([
                'name'        => $name,
                'description' => $description,
            ])->id;
        }

        // ---- Suppliers ----
        $suppliers = [];
        foreach ([
            ['Phnom Penh Beverage Co.', '012111222', 'Phnom Penh'],
            ['Angkor Foods Trading',    '012333444', 'Phnom Penh'],
            ['City Household Supply',   '012555666', 'Kandal'],
        ] as [$name, $phone, $address]) {
            $suppliers[$name] = Supplier::create([
                'name'    => $name,
                'phone'   => $phone,
                'address' => $address,
            ])->id;
        }

        // ---- Products: [barcode, name, category, supplier, cost, price, stock] ----
        $products = [
            ['8850001000011', 'Mineral Water 500ml',    'Drinks',        'Phnom Penh Beverage Co.', 0.20, 0.35, 120],
            ['8850001000028', 'Cola Can 330ml',         'Drinks',        'Phnom Penh Beverage Co.', 0.45, 0.75, 96],
            ['8850001000035', 'Orange Juice 250ml',     'Drinks',        'Phnom Penh Beverage Co.', 0.50, 0.90, 48],
            ['8850001000042', 'Energy Drink 250ml',     'Drinks',        'Phnom Penh Beverage Co.', 0.60, 1.00, 60],
            ['8850002000019', 'Potato Chips 50g',       'Snacks',        'Angkor Foods Trading',    0.55, 0.95, 80],
            ['8850002000026', 'Chocolate Biscuit',      'Snacks',        'Angkor Foods Trading',    0.40, 0.70, 70],
            ['8850002000033', 'Gummy Candy 40g',        'Snacks',        'Angkor Foods Trading',    0.30, 0.55, 3],
            ['8850003000014', 'Instant Noodles Chicken','Instant Food',  'Angkor Foods Trading',    0.25, 0.45, 150],
            ['8850003000021', 'Instant Noodles Spicy',  'Instant Food',  'Angkor Foods Trading',    0.25, 0.45, 5],
            ['8850003000038', 'Canned Sardines',        'Instant Food',  'Angkor Foods Trading',    0.90, 1.50, 40],
            ['8850004000019', 'Dish Soap 500ml',        'Household',     'City Household Supply',   0.80, 1.40, 30],
            ['8850004000026', 'Tissue Box',             'Household',     'City Household Supply',   0.50, 0.90, 45],
            ['8850005000012', 'Shampoo Sachet',         'Personal Care', 'City Household Supply',   0.08, 0.15, 200],
            ['8850005000029', 'Toothpaste 100g',        'Personal Care', 'City Household Supply',   0.90, 1.60, 0],
            ['8850005000036', 'Bar Soap',               'Personal Care', 'City Household Supply',   0.35, 0.65, 55],
        ];

        foreach ($products as [$barcode, $name, $cat, $sup, $cost, $price, $stock]) {
            // stock_quantity is not fillable, so set it explicitly
            $product = new Product([
                'category_id'   => $categories[$cat],
                'supplier_id'   => $suppliers[$sup],
                'barcode'       => $barcode,
                'name'          => $name,
                'cost_price'    => $cost,
                'selling_price' => $price,
            ]);
            $product->stock_quantity = $stock;
            $product->save();
        }
    }
}