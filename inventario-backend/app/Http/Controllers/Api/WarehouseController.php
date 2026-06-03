<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class WarehouseController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Warehouse::where('is_active', true)->orderBy('name')->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'code'        => 'required|string|unique:warehouses',
            'address'     => 'nullable|string',
            'responsible' => 'nullable|string',
        ]);

        return response()->json(Warehouse::create($validated), 201);
    }

    public function update(Request $request, Warehouse $warehouse): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'sometimes|required|string',
            'address'     => 'nullable|string',
            'responsible' => 'nullable|string',
            'is_active'   => 'boolean',
        ]);

        $warehouse->update($validated);
        return response()->json($warehouse);
    }

    public function destroy(Warehouse $warehouse): JsonResponse
    {
        if ($warehouse->stock()->where('quantity', '>', 0)->exists()) {
            return response()->json(
                ['message' => 'No se puede eliminar un almacén con stock activo.'],
                422
            );
        }
        $warehouse->delete();
        return response()->json(['message' => 'Almacén eliminado']);
    }
}
