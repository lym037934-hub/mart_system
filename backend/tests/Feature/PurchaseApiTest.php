<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PurchaseApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_purchase_total_and_receipt_status_are_persisted(): void
    {
        $admin = new User([
            'name' => 'Admin',
            'email' => 'admin@example.test',
            'password' => 'password123',
        ]);
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $category = Category::create(['name' => 'Pantry']);
        $supplier = Supplier::create(['name' => 'Wholesale']);
        $product = Product::create([
            'category_id' => $category->id,
            'supplier_id' => $supplier->id,
            'barcode' => '987654321',
            'name' => 'Rice',
            'cost_price' => 3,
            'selling_price' => 5,
        ]);

        $purchase = $this->actingAs($admin, 'sanctum')->postJson('/api/purchases', [
            'supplier_id' => $supplier->id,
            'items' => [[
                'product_id' => $product->id,
                'quantity' => 2,
                'unit_cost' => 4.25,
            ]],
        ])->assertCreated()
            ->assertJsonPath('total', '8.50')
            ->assertJsonPath('status', 'pending');

        $purchaseId = $purchase->json('id');

        $this->postJson("/api/purchases/{$purchaseId}/receive")
            ->assertOk()
            ->assertJsonPath('status', 'received');

        $this->assertDatabaseHas('purchases', [
            'id' => $purchaseId,
            'total' => '8.50',
            'status' => 'received',
        ]);
        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock_quantity' => 2]);
        $this->assertDatabaseHas('stock_movements', [
            'product_id' => $product->id,
            'user_id' => $admin->id,
            'type' => 'purchase',
            'quantity_change' => 2,
            'reference_type' => 'purchase',
            'reference_id' => $purchaseId,
        ]);

        $this->postJson('/api/stock-adjustments', [
            'product_id' => $product->id,
            'quantity_change' => -1,
        ])->assertCreated()
            ->assertJsonPath('type', 'adjustment')
            ->assertJsonPath('quantity_change', -1);

        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock_quantity' => 1]);

        $this->postJson('/api/stock-adjustments', [
            'product_id' => $product->id,
            'quantity_change' => -2,
        ])->assertUnprocessable();

        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock_quantity' => 1]);
    }
}
