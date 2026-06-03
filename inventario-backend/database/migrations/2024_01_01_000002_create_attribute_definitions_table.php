<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Atributos dinámicos por categoría.
 * Ejemplo: Categoría "Electrónica" puede tener atributos
 * "Voltaje", "Garantía (meses)", "Marca"
 * Categoría "Ropa" puede tener "Talla", "Color", "Material"
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attribute_definitions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('category_id');
            $table->string('name');
            $table->string('key');                      // identificador único por categoría
            $table->enum('type', [
                'text', 'number', 'boolean',
                'select', 'multiselect', 'date'
            ])->default('text');
            $table->json('options')->nullable();        // opciones para select/multiselect
            $table->string('unit')->nullable();         // ej: "kg", "cm", "V"
            $table->boolean('is_required')->default(false);
            $table->boolean('is_filterable')->default(false);
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->foreign('category_id')->references('id')->on('categories')->cascadeOnDelete();
            $table->unique(['category_id', 'key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attribute_definitions');
    }
};
