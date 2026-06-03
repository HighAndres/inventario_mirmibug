<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class SupplierController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $suppliers = Supplier::withCount('purchaseOrders')
            ->when($request->search, fn($q, $s) =>
                $q->where('name', 'like', "%$s%")
                  ->orWhere('code', 'like', "%$s%")
                  ->orWhere('email', 'like', "%$s%")
            )
            ->when($request->active !== null, fn($q) =>
                $q->where('is_active', $request->boolean('active'))
            )
            ->orderBy('name')
            ->get();

        return response()->json($suppliers);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'         => 'required|string|max:255',
            'rfc'          => 'nullable|string|max:20',
            'contact_name' => 'nullable|string',
            'email'        => 'nullable|email',
            'phone'        => 'nullable|string',
            'address'      => 'nullable|string',
            'city'         => 'nullable|string',
            'country'      => 'nullable|string',
            'payment_days' => 'nullable|integer|min:0',
            'currency'     => 'nullable|string|max:3',
            'notes'        => 'nullable|string',
        ]);

        $validated['code'] = 'PROV-' . strtoupper(Str::random(6));

        return response()->json(Supplier::create($validated), 201);
    }

    public function show(Supplier $supplier): JsonResponse
    {
        return response()->json(
            $supplier->load(['purchaseOrders' => fn($q) => $q->latest()->limit(5)])
        );
    }

    public function update(Request $request, Supplier $supplier): JsonResponse
    {
        $validated = $request->validate([
            'name'         => 'sometimes|required|string|max:255',
            'rfc'          => 'nullable|string|max:20',
            'contact_name' => 'nullable|string',
            'email'        => 'nullable|email',
            'phone'        => 'nullable|string',
            'address'      => 'nullable|string',
            'city'         => 'nullable|string',
            'payment_days' => 'nullable|integer|min:0',
            'is_active'    => 'boolean',
            'notes'        => 'nullable|string',
        ]);

        $supplier->update($validated);
        return response()->json($supplier);
    }

    public function destroy(Supplier $supplier): JsonResponse
    {
        if ($supplier->purchaseOrders()->whereNotIn('status', ['cancelada'])->exists()) {
            return response()->json(['message' => 'El proveedor tiene órdenes activas.'], 422);
        }
        $supplier->delete();
        return response()->json(['message' => 'Proveedor eliminado']);
    }
}
