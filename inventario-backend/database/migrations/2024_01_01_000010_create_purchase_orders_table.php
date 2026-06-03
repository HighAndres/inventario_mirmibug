<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_orders', function (Blueprint $table) {
            $table->id();
            $table->string('folio')->unique();           // OC-2024-0001
            $table->unsignedBigInteger('supplier_id');
            $table->unsignedBigInteger('warehouse_id');  // dónde ingresará la mercancía
            $table->unsignedBigInteger('created_by');
            $table->enum('status', [
                'borrador',    // en edición
                'enviada',     // enviada al proveedor
                'confirmada',  // proveedor confirmó
                'recibida',    // mercancía recibida (genera entrada de inventario)
                'cancelada',
            ])->default('borrador');
            $table->date('expected_date')->nullable();   // fecha esperada de entrega
            $table->date('received_date')->nullable();
            $table->decimal('subtotal', 14, 2)->default(0);
            $table->decimal('tax_rate', 5, 2)->default(16);  // IVA
            $table->decimal('tax_amount', 14, 2)->default(0);
            $table->decimal('total', 14, 2)->default(0);
            $table->string('currency')->default('MXN');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('supplier_id')->references('id')->on('suppliers');
            $table->foreign('warehouse_id')->references('id')->on('warehouses');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_orders');
    }
};
