<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Product::with(['category', 'stock'])
            ->when($request->search, fn($q, $s) =>
                $q->where('name', 'like', "%$s%")
                  ->orWhere('sku', 'like', "%$s%")
                  ->orWhere('barcode', 'like', "%$s%")
            )
            ->when($request->category_id, fn($q, $c) =>
                $q->where('category_id', $c)
            )
            ->when($request->critical, fn($q) =>
                $q->whereHas('stock', fn($sq) =>
                    $sq->whereRaw('quantity <= products.min_stock')
                )
            )
            ->when($request->active !== null, fn($q) =>
                $q->where('is_active', $request->boolean('active'))
            );

        $products = $query->orderBy('name')
            ->paginate($request->per_page ?? 20);

        // Agregar stock total y bandera crítica
        $products->getCollection()->transform(function ($p) {
            $p->total_stock = $p->total_stock;
            $p->is_critical  = $p->is_critical;
            return $p;
        });

        return response()->json($products);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'sku'         => 'required|string|unique:products',
            'category_id' => 'required|exists:categories,id',
            'cost_price'  => 'nullable|numeric|min:0',
            'sale_price'  => 'nullable|numeric|min:0',
            'unit'        => 'nullable|string',
            'min_stock'   => 'nullable|integer|min:0',
            'barcode'     => 'nullable|string|unique:products',
            'attributes'  => 'nullable|array',
        ]);

        $product = Product::create($validated);

        return response()->json($product->load('category'), 201);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json(
            $product->load(['category', 'category.attributeDefinitions', 'stock.warehouse'])
        );
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'sometimes|required|string|max:255',
            'sku'         => "sometimes|required|string|unique:products,sku,{$product->id}",
            'category_id' => 'sometimes|required|exists:categories,id',
            'cost_price'  => 'nullable|numeric|min:0',
            'sale_price'  => 'nullable|numeric|min:0',
            'unit'        => 'nullable|string',
            'min_stock'   => 'nullable|integer|min:0',
            'attributes'  => 'nullable|array',
            'is_active'   => 'boolean',
        ]);

        $product->update($validated);

        return response()->json($product->load('category'));
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();
        return response()->json(['message' => 'Producto eliminado']);
    }
}
