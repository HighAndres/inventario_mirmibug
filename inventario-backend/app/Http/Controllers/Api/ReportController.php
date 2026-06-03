<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Movement;
use App\Models\Product;
use App\Models\Stock;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    /**
     * Valorización del inventario actual.
     * Retorna: producto, stock, costo unitario, valor total.
     */
    public function valuation(Request $request): JsonResponse
    {
        $data = Product::with(['category', 'stock.warehouse'])
            ->where('is_active', true)
            ->where('track_stock', true)
            ->get()
            ->map(function ($p) {
                $totalStock = $p->stock->sum('quantity');
                $costValue  = $totalStock * $p->cost_price;
                $saleValue  = $totalStock * $p->sale_price;

                return [
                    'id'          => $p->id,
                    'sku'         => $p->sku,
                    'name'        => $p->name,
                    'category'    => $p->category->name ?? '—',
                    'unit'        => $p->unit,
                    'stock'       => $totalStock,
                    'min_stock'   => $p->min_stock,
                    'is_critical' => $totalStock <= $p->min_stock,
                    'cost_price'  => (float) $p->cost_price,
                    'sale_price'  => (float) $p->sale_price,
                    'cost_value'  => round($costValue, 2),
                    'sale_value'  => round($saleValue, 2),
                    'warehouses'  => $p->stock->map(fn($s) => [
                        'warehouse' => $s->warehouse->name ?? '—',
                        'quantity'  => (float) $s->quantity,
                    ]),
                ];
            });

        $summary = [
            'total_products'  => $data->count(),
            'total_cost'      => round($data->sum('cost_value'), 2),
            'total_sale'      => round($data->sum('sale_value'), 2),
            'critical_count'  => $data->where('is_critical', true)->count(),
            'zero_stock'      => $data->where('stock', 0)->count(),
        ];

        return response()->json([
            'summary' => $summary,
            'items'   => $data->values(),
        ]);
    }

    /**
     * Reporte de movimientos con totales.
     */
    public function movements(Request $request): JsonResponse
    {
        $request->validate([
            'from'         => 'nullable|date',
            'to'           => 'nullable|date',
            'product_id'   => 'nullable|exists:products,id',
            'warehouse_id' => 'nullable|exists:warehouses,id',
            'type'         => 'nullable|in:entrada,salida,transferencia,ajuste,devolucion',
        ]);

        $query = Movement::with(['product.category', 'warehouse'])
            ->when($request->from, fn($q, $d) => $q->whereDate('created_at', '>=', $d))
            ->when($request->to,   fn($q, $d) => $q->whereDate('created_at', '<=', $d))
            ->when($request->product_id,   fn($q, $id) => $q->where('product_id', $id))
            ->when($request->warehouse_id, fn($q, $id) => $q->where('warehouse_id', $id))
            ->when($request->type,         fn($q, $t)  => $q->where('type', $t))
            ->orderByDesc('created_at');

        $movements = $query->limit(2000)->get();

        $summary = [
            'total'        => $movements->count(),
            'entradas'     => $movements->where('type', 'entrada')->sum('quantity'),
            'salidas'      => $movements->where('type', 'salida')->sum('quantity'),
            'transferencias' => $movements->where('type', 'transferencia')->count(),
            'ajustes'      => $movements->where('type', 'ajuste')->count(),
        ];

        return response()->json([
            'summary' => $summary,
            'items'   => $movements->map(fn($m) => [
                'reference'    => $m->reference,
                'date'         => $m->created_at->format('d/m/Y H:i'),
                'type'         => $m->type,
                'product'      => $m->product->name ?? '—',
                'sku'          => $m->product->sku ?? '—',
                'category'     => $m->product->category->name ?? '—',
                'warehouse'    => $m->warehouse->name ?? '—',
                'quantity'     => (float) $m->quantity,
                'unit_cost'    => (float) $m->unit_cost,
                'total_cost'   => round((float) $m->quantity * (float) $m->unit_cost, 2),
                'stock_before' => (float) $m->quantity_before,
                'stock_after'  => (float) $m->quantity_after,
                'document_ref' => $m->document_ref ?? '',
                'notes'        => $m->notes ?? '',
            ]),
        ]);
    }

    /**
     * Productos con más movimientos (rotación).
     */
    public function rotation(Request $request): JsonResponse
    {
        $from = $request->from ?? now()->subDays(30)->toDateString();
        $to   = $request->to   ?? now()->toDateString();

        $data = Movement::select(
            'product_id',
            DB::raw('SUM(CASE WHEN type = "entrada" THEN quantity ELSE 0 END) as total_entradas'),
            DB::raw('SUM(CASE WHEN type = "salida"  THEN quantity ELSE 0 END) as total_salidas'),
            DB::raw('COUNT(*) as total_movimientos')
        )
        ->whereDate('created_at', '>=', $from)
        ->whereDate('created_at', '<=', $to)
        ->groupBy('product_id')
        ->orderByDesc('total_movimientos')
        ->limit(20)
        ->with('product.category')
        ->get()
        ->map(fn($m) => [
            'product'           => $m->product->name ?? '—',
            'sku'               => $m->product->sku ?? '—',
            'category'          => $m->product->category->name ?? '—',
            'total_entradas'    => (float) $m->total_entradas,
            'total_salidas'     => (float) $m->total_salidas,
            'total_movimientos' => (int) $m->total_movimientos,
        ]);

        return response()->json($data);
    }
}
