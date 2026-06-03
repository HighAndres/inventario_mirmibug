<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $customers = Customer::withCount('saleOrders')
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

        return response()->json($customers);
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
            'credit_days'  => 'nullable|integer|min:0',
            'credit_limit' => 'nullable|numeric|min:0',
            'currency'     => 'nullable|string|max:3',
            'notes'        => 'nullable|string',
            'is_active'    => 'boolean',
        ]);

        return response()->json(Customer::create($validated), 201);
    }

    public function show(Customer $customer): JsonResponse
    {
        return response()->json(
            $customer->load(['saleOrders' => fn($q) => $q->latest()->limit(5)])
        );
    }

    public function update(Request $request, Customer $customer): JsonResponse
    {
        $validated = $request->validate([
            'name'         => 'sometimes|required|string|max:255',
            'rfc'          => 'nullable|string|max:20',
            'contact_name' => 'nullable|string',
            'email'        => 'nullable|email',
            'phone'        => 'nullable|string',
            'address'      => 'nullable|string',
            'city'         => 'nullable|string',
            'country'      => 'nullable|string',
            'credit_days'  => 'nullable|integer|min:0',
            'credit_limit' => 'nullable|numeric|min:0',
            'currency'     => 'nullable|string|max:3',
            'notes'        => 'nullable|string',
            'is_active'    => 'boolean',
        ]);

        $customer->update($validated);
        return response()->json($customer);
    }

    public function destroy(Customer $customer): JsonResponse
    {
        if ($customer->saleOrders()->whereNotIn('status', ['cancelada'])->exists()) {
            return response()->json(['message' => 'El cliente tiene órdenes de salida activas.'], 422);
        }
        $customer->delete();
        return response()->json(['message' => 'Cliente eliminado']);
    }
}
