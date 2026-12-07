<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductDiscount;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SaleApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_configured_frontend_origin_can_call_api(): void
    {
        $this->call('OPTIONS', '/api/sales', [], [], [], [
            'HTTP_ORIGIN' => 'http://localhost:5173',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
        ])->assertNoContent()
            ->assertHeader('access-control-allow-origin', 'http://localhost:5173');
    }

    public function test_sale_applies_discount_and_updates_stock_and_history_atomically(): void
    {
        [$cashier, $product] = $this->createSaleFixtures(stock: 5);
        $discount = ProductDiscount::create([
            'product_id' => $product->id,
            'created_by' => $cashier->id,
            'type' => ProductDiscount::TYPE_PERCENT,
            'value' => 10,
            'starts_at' => now()->subMinute(),
            'ends_at' => now()->addHour(),
            'is_active' => true,
        ]);

        $response = $this->actingAs($cashier, 'sanctum')->postJson('/api/sales', [
            'payment_method' => 'card',
            'items' => [[
                'product_id' => $product->id,
                'discount_id' => $discount->id,
                'quantity' => 2,
            ]],
        ]);

        $response->assertCreated()
            ->assertJsonPath('subtotal', '25.00')
            ->assertJsonPath('discount', '2.50')
            ->assertJsonPath('total', '22.50');

        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock_quantity' => 3]);
        $this->assertDatabaseHas('sale_items', [
            'product_id' => $product->id,
            'quantity' => 2,
            'original_price' => '12.50',
            'discount_amount' => '2.50',
            'unit_price' => '11.25',
            'subtotal' => '22.50',
        ]);
        $this->assertDatabaseHas('stock_movements', [
            'product_id' => $product->id,
            'user_id' => $cashier->id,
            'type' => 'sale',
            'quantity_change' => -2,
            'reference_type' => 'sale',
        ]);
        $this->assertDatabaseHas('sales_records', [
            'product_id' => $product->id,
            'category_id' => $product->category_id,
            'cashier_id' => $cashier->id,
            'line_total' => '22.50',
        ]);
    }

    public function test_sale_with_insufficient_stock_does_not_create_partial_records(): void
    {
        [$cashier, $product] = $this->createSaleFixtures(stock: 1);

        $this->actingAs($cashier, 'sanctum')->postJson('/api/sales', [
            'payment_method' => 'cash',
            'items' => [[
                'product_id' => $product->id,
                'quantity' => 2,
            ]],
        ])->assertUnprocessable();

        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock_quantity' => 1]);
        $this->assertDatabaseCount('sales', 0);
        $this->assertDatabaseCount('sale_items', 0);
        $this->assertDatabaseCount('stock_movements', 0);
        $this->assertDatabaseCount('sales_records', 0);
    }

    private function createSaleFixtures(int $stock): array
    {
        $cashier = new User([
            'name' => 'Cashier',
            'email' => 'cashier@example.test',
            'password' => 'password123',
        ]);
        $cashier->role = User::ROLE_CASHIER;
        $cashier->save();

        $category = Category::create(['name' => 'Drinks']);
        $supplier = Supplier::create(['name' => 'Supplier']);
        $product = Product::create([
            'category_id' => $category->id,
            'supplier_id' => $supplier->id,
            'barcode' => '123456789',
            'name' => 'Water',
            'cost_price' => 5,
            'selling_price' => 12.5,
        ]);
        $product->stock_quantity = $stock;
        $product->save();

        return [$cashier, $product];
    }
}
