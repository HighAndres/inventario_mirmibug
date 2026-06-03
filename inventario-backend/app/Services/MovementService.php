<?php

namespace App\Services;

use App\Models\Movement;
use App\Models\Stock;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MovementService
{
    /**
     * Registra un movimiento y actualiza el stock automáticamente.
     */
    public function register(array $data): Movement
    {
        return DB::transaction(function () use ($data) {

            $stock = Stock::firstOrCreate(
                ['product_id' => $data['product_id'], 'warehouse_id' => $data['warehouse_id']],
                ['quantity' => 0]
            );

            $quantityBefore = $stock->quantity;

            // Calcular nuevo stock según tipo
            $newQuantity = match ($data['type']) {
                'entrada', 'devolucion' => $quantityBefore + $data['quantity'],
                'salida'                => $quantityBefore - $data['quantity'],
                'ajuste'                => $data['quantity'],
                'transferencia'         => $quantityBefore - $data['quantity'],
                default                 => throw new \InvalidArgumentException("Tipo de movimiento inválido: {$data['type']}"),
            };

            if ($newQuantity < 0) {
                throw new \Exception("Stock insuficiente. Disponible: {$quantityBefore}");
            }

            // Actualizar stock origen
            $stock->update(['quantity' => $newQuantity]);

            // Si es transferencia, sumar al almacén destino
            if ($data['type'] === 'transferencia' && isset($data['destination_warehouse_id'])) {
                Stock::firstOrCreate(
                    ['product_id' => $data['product_id'], 'warehouse_id' => $data['destination_warehouse_id']],
                    ['quantity' => 0]
                )->increment('quantity', $data['quantity']);
            }

            return Movement::create([
                ...$data,
                'reference'       => $this->generateReference($data['type']),
                'quantity_before' => $quantityBefore,
                'quantity_after'  => $newQuantity,
            ]);
        });
    }

    private function generateReference(string $type): string
    {
        $prefix = match ($type) {
            'entrada'        => 'ENT',
            'salida'         => 'SAL',
            'transferencia'  => 'TRF',
            'ajuste'         => 'AJU',
            'devolucion'     => 'DEV',
            default          => 'MOV',
        };
        return $prefix . '-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5));
    }
}
