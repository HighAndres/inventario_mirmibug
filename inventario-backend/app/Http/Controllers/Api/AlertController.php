<?php

namespace App\Http\Controllers\Api;

use App\Console\Commands\SendStockAlerts;
use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Artisan;

class AlertController extends Controller
{
    /**
     * Lista los productos en stock crítico.
     */
    public function critical(): JsonResponse
    {
        $products = Product::with(['category', 'stock.warehouse'])
            ->where('is_active', true)
            ->where('track_stock', true)
            ->get()
            ->filter(fn($p) => $p->total_stock <= $p->min_stock)
            ->map(fn($p) => [
                'id'        => $p->id,
                'name'      => $p->name,
                'sku'       => $p->sku,
                'category'  => $p->category->name ?? '—',
                'unit'      => $p->unit,
                'stock'     => $p->total_stock,
                'min_stock' => $p->min_stock,
            ])
            ->values();

        return response()->json($products);
    }

    /**
     * Dispara el envío manual de alertas.
     */
    public function sendNow(): JsonResponse
    {
        Artisan::call('inventory:stock-alerts', ['--force' => true]);
        $output = Artisan::output();

        return response()->json([
            'message' => 'Alerta enviada.',
            'output'  => trim($output),
        ]);
    }
}
