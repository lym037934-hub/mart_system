<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductDiscountApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_update_and_delete_product_discounts(): void
    {
        $admin = new User([
            'name' => 'Admin',
            'email' => 'discount-admin@example.test',
            'password' => 'password123',
        ]);
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $category = Category::create(['name' => 'Snacks']);
        $supplier = Supplier::create(['name' => 'Distributor']);
        $product = Product::create([
            'category_id' => $category->id,
            'supplier_id' => $supplier->id,
            'barcode' => 'discount-product',
            'name' => 'Chips',
            'cost_price' => 1,
            'selling_price' => 2,
        ]);
        $payload = [
            'product_id' => $product->id,
            'type' => 'percent',
            'value' => 15,
            'starts_at' => now()->subMinute()->toDateTimeString(),
            'ends_at' => now()->addDay()->toDateTimeString(),
            'is_active' => true,
        ];

        $response = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/product-discounts', $payload)
            ->assertCreated()
            ->assertJsonPath('created_by', $admin->id);

        $discountId = $response->json('id');

        $this->getJson("/api/product-discounts/{$discountId}")
            ->assertOk()
            ->assertJsonPath('id', $discountId);

        $this->putJson("/api/product-discounts/{$discountId}", [
            ...$payload,
            'value' => 20,
        ])->assertOk()
            ->assertJsonPath('value', '20.00');

        $this->deleteJson("/api/product-discounts/{$discountId}")->assertNoContent();
        $this->assertDatabaseMissing('product_discounts', ['id' => $discountId]);
    }

    public function test_percentage_discount_cannot_exceed_one_hundred(): void
    {
        $admin = new User([
            'name' => 'Admin',
            'email' => 'discount-validation-admin@example.test',
            'password' => 'password123',
        ]);
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $category = Category::create(['name' => 'Bakery']);
        $supplier = Supplier::create(['name' => 'Bakery Supplier']);
        $product = Product::create([
            'category_id' => $category->id,
            'supplier_id' => $supplier->id,
            'barcode' => 'discount-validation-product',
            'name' => 'Bread',
            'cost_price' => 1,
            'selling_price' => 2,
        ]);

        $this->actingAs($admin, 'sanctum')->postJson('/api/product-discounts', [
            'product_id' => $product->id,
            'type' => 'percent',
            'value' => 101,
            'starts_at' => now()->toDateTimeString(),
            'ends_at' => now()->addDay()->toDateTimeString(),
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('value');

        $this->assertDatabaseCount('product_discounts', 0);
    }
}
