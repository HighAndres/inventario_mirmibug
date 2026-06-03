<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('movements', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique();          // número de movimiento
            $table->enum('type', [
                'entrada',      // compra, recepción
                'salida',       // venta, consumo
                'transferencia',// entre almacenes
                'ajuste',       // corrección de inventario
                'devolucion',   // devolución de cliente/proveedor
            ]);
            $table->unsignedBigInteger('product_id');
            $table->unsignedBigInteger('warehouse_id');
            $table->unsignedBigInteger('destination_warehouse_id')->nullable(); // para transferencias
            $table->decimal('quantity', 12, 3);
            $table->decimal('unit_cost', 12, 2)->nullable();
            $table->decimal('quantity_before', 12, 3)->default(0); // auditoría
            $table->decimal('quantity_after', 12, 3)->default(0);  // auditoría
            $table->text('notes')->nullable();
            $table->string('document_ref')->nullable();    // factura, orden de compra, etc.
            $table->unsignedBigInteger('user_id')->nullable();
            $table->timestamps();

            $table->foreign('product_id')->references('id')->on('products');
            $table->foreign('warehouse_id')->references('id')->on('warehouses');
            $table->foreign('destination_warehouse_id')->references('id')->on('warehouses')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('movements');
    }
};
