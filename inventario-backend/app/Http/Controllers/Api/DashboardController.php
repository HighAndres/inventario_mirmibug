<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Movement;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $thisMonth  = now()->startOfMonth();
        $stockSubq  = 'COALESCE((SELECT SUM(s.quantity) FROM stock s WHERE s.product_id = products.id), 0)';

        // ── KPIs ─────────────────────────────────────────────────────────────
        $totalProducts = Product::where('is_active', true)->count();

        $lowStockCount = Product::where('is_active', true)
            ->whereRaw("{$stockSubq} <= products.min_stock")
            ->count();

        $inventoryValue = (float) Product::where('is_active', true)
            ->selectRaw("SUM(({$stockSubq}) * products.cost_price) as total")
            ->value('total');

        $movementsThisMonth = Movement::where('created_at', '>=', $thisMonth)->count();

        // ── Movimientos recientes (últimos 5) ─────────────────────────────────
        $recentMovements = Movement::with('product')
            ->leftJoin('users', 'users.id', '=', 'movements.user_id')
            ->select('movements.*', 'users.name as user_name_raw')
            ->latest('movements.created_at')
            ->limit(5)
            ->get()
            ->map(fn ($m) => [
                'id'           => $m->id,
                'product_name' => $m->product->name ?? '-',
                'type'         => $m->type,
                'quantity'     => (int) $m->quantity,
                'created_at'   => $m->created_at->toDateString(),
                'user_name'    => $m->user_name_raw ?? 'Sistema',
            ]);

        // ── Productos con stock crítico ───────────────────────────────────────
        $lowStockProducts = Product::with(['stock.warehouse'])
            ->where('is_active', true)
            ->whereRaw("{$stockSubq} <= products.min_stock")
            ->limit(10)
            ->get()
            ->map(fn ($p) => [
                'id'             => $p->id,
                'name'           => $p->name,
                'sku'            => $p->sku,
                'stock_actual'   => (int) $p->total_stock,
                'stock_min'      => (int) $p->min_stock,
                'warehouse_name' => $p->stock->first()?->warehouse?->name ?? 'Principal',
            ]);

        // ── Gráfica: movimientos últimos 6 meses ─────────────────────────────
        $movimientosMeses = Movement::select(
            DB::raw("DATE_FORMAT(created_at, '%Y-%m') as mes"),
            DB::raw("SUM(CASE WHEN type = 'entrada' THEN quantity ELSE 0 END) as entradas"),
            DB::raw("SUM(CASE WHEN type = 'salida'  THEN quantity ELSE 0 END) as salidas")
        )
        ->where('created_at', '>=', now()->subMonths(6))
        ->groupBy('mes')
        ->orderBy('mes')
        ->get();

        return response()->json([
            'total_products'       => $totalProducts,
            'low_stock_count'      => $lowStockCount,
            'inventory_value'      => $inventoryValue,
            'movements_this_month' => $movementsThisMonth,
            'recent_movements'     => $recentMovements,
            'low_stock_products'   => $lowStockProducts,
            'movimientos_meses'    => $movimientosMeses,
        ]);
    }
}
