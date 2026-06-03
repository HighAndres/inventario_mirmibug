<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sale_order_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sale_order_id');
            $table->unsignedBigInteger('product_id')->nullable();
            $table->string('description')->nullable();
            $table->decimal('quantity',    12, 3);
            $table->decimal('unit_price',  14, 2)->default(0);
            $table->decimal('discount',    5,  2)->default(0);  // % descuento por línea
            $table->decimal('total',       14, 2)->default(0);
            $table->decimal('dispatched_qty', 12, 3)->default(0);
            $table->timestamps();

            $table->foreign('sale_order_id')->references('id')->on('sale_orders')->onDelete('cascade');
            $table->foreign('product_id')->references('id')->on('products')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sale_order_items');
    }
};
