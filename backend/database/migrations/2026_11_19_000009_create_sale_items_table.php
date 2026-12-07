<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sale_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sale_id')->constrained('sales')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            $table->foreignId('discount_id')->nullable()->constrained('product_discounts')->nullOnDelete();
            $table->integer('quantity');
            $table->decimal('original_price', 12, 2);              // price snapshot
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->decimal('unit_price', 12, 2);                  // price after discount
            $table->decimal('subtotal', 12, 2);
            $table->timestamps();
        });

        DB::statement('ALTER TABLE sale_items ADD CONSTRAINT sale_items_quantity_check CHECK (quantity > 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('sale_items');
    }
};
