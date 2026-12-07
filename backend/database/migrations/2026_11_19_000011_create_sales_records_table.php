<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // One flat row per product sold, for data analysts.
        Schema::create('sales_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sale_item_id')->unique()->constrained('sale_items')->restrictOnDelete();
            $table->timestamp('sale_date')->useCurrent();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            $table->string('product_name', 150);
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->string('category_name', 100);
            $table->integer('quantity');
            $table->decimal('unit_price', 12, 2);
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->decimal('line_total', 12, 2);
            $table->string('payment_method', 20);
            $table->foreignId('cashier_id')->constrained('users')->restrictOnDelete();
            $table->timestamps();

            $table->index('sale_date');
            $table->index('product_id');
            $table->index('category_id');
        });

        DB::statement('ALTER TABLE sales_records ADD CONSTRAINT sales_records_quantity_check CHECK (quantity > 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('sales_records');
    }
};
