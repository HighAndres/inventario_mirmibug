<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Movement;
use App\Services\MovementService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class MovementController extends Controller
{
    public function __construct(private MovementService $service) {}

    public function index(Request $request): JsonResponse
    {
        $movements = Movement::with(['product', 'warehouse', 'destinationWarehouse'])
            ->when($request->product_id, fn($q, $p) => $q->where('product_id', $p))
            ->when($request->warehouse_id, fn($q, $w) => $q->where('warehouse_id', $w))
            ->when($request->type, fn($q, $t) => $q->where('type', $t))
            ->when($request->from, fn($q, $d) => $q->whereDate('created_at', '>=', $d))
            ->when($request->to,   fn($q, $d) => $q->whereDate('created_at', '<=', $d))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json($movements);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type'                     => 'required|in:entrada,salida,transferencia,ajuste,devolucion',
            'product_id'               => 'required|exists:products,id',
            'warehouse_id'             => 'required|exists:warehouses,id',
            'destination_warehouse_id' => 'nullable|exists:warehouses,id|different:warehouse_id',
            'quantity'                 => 'required|numeric|min:0.001',
            'unit_cost'                => 'nullable|numeric|min:0',
            'notes'                    => 'nullable|string',
            'document_ref'             => 'nullable|string',
        ]);

        try {
            $movement = $this->service->register($validated);
            return response()->json($movement->load(['product', 'warehouse']), 201);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    public function show(Movement $movement): JsonResponse
    {
        return response()->json(
            $movement->load(['product', 'warehouse', 'destinationWarehouse'])
        );
    }
}
