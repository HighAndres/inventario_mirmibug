<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sale_orders', function (Blueprint $table) {
            $table->id();
            $table->string('folio')->unique();              // OS-2024-0001
            $table->unsignedBigInteger('customer_id');
            $table->unsignedBigInteger('warehouse_id');     // almacén origen del despacho
            $table->unsignedBigInteger('created_by');
            $table->enum('status', [
                'borrador',     // en edición
                'confirmada',   // aprobada, pendiente de despacho
                'despachada',   // mercancía salió (genera salida de inventario)
                'cancelada',
            ])->default('borrador');
            $table->date('order_date')->nullable();
            $table->date('delivery_date')->nullable();      // fecha prometida de entrega
            $table->date('dispatched_date')->nullable();    // fecha real de despacho
            $table->decimal('subtotal',   14, 2)->default(0);
            $table->decimal('tax_rate',    5, 2)->default(16);
            $table->decimal('tax_amount', 14, 2)->default(0);
            $table->decimal('discount',   14, 2)->default(0);
            $table->decimal('total',      14, 2)->default(0);
            $table->string('currency')->default('MXN');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('customer_id')->references('id')->on('customers');
            $table->foreign('warehouse_id')->references('id')->on('warehouses');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sale_orders');
    }
};
