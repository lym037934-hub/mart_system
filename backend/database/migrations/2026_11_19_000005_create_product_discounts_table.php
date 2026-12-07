<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_discounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->string('type', 10)->default('percent');
            $table->decimal('value', 12, 2);
            $table->timestamp('starts_at');
            $table->timestamp('ends_at');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['product_id', 'is_active']);
        });

        DB::statement("ALTER TABLE product_discounts ADD CONSTRAINT product_discounts_type_check CHECK (type IN ('percent', 'fixed'))");
        DB::statement('ALTER TABLE product_discounts ADD CONSTRAINT product_discounts_value_check CHECK (value > 0)');
        DB::statement("ALTER TABLE product_discounts ADD CONSTRAINT product_discounts_percent_check CHECK (type <> 'percent' OR value <= 100)");
        DB::statement('ALTER TABLE product_discounts ADD CONSTRAINT product_discounts_dates_check CHECK (ends_at > starts_at)');
    }

    public function down(): void
    {
        Schema::dropIfExists('product_discounts');
    }
};
