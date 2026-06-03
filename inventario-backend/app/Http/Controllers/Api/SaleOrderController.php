<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SaleOrder;
use App\Models\Stock;
use App\Services\MovementService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Barryvdh\DomPDF\Facade\Pdf;

class SaleOrderController extends Controller
{
    public function __construct(private MovementService $movementService) {}

    /* ─── Index ──────────────────────────────────────────────── */
    public function index(Request $request): JsonResponse
    {
        $orders = SaleOrder::with(['customer', 'warehouse', 'createdBy'])
            ->withCount('items')
            ->when($request->customer_id, fn($q, $id) => $q->where('customer_id', $id))
            ->when($request->status,      fn($q, $s)  => $q->where('status', $s))
            ->when($request->search,      fn($q, $s)  =>
                $q->where('folio', 'like', "%$s%")
                  ->orWhereHas('customer', fn($cq) => $cq->where('name', 'like', "%$s%"))
            )
            ->when($request->from, fn($q, $d) => $q->whereDate('order_date', '>=', $d))
            ->when($request->to,   fn($q, $d) => $q->whereDate('order_date', '<=', $d))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json($orders);
    }

    /* ─── Store ──────────────────────────────────────────────── */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_id'   => 'required|exists:customers,id',
            'warehouse_id'  => 'required|exists:warehouses,id',
            'order_date'    => 'nullable|date',
            'delivery_date' => 'nullable|date',
            'tax_rate'      => 'nullable|numeric|min:0|max:100',
            'discount'      => 'nullable|numeric|min:0',
            'currency'      => 'nullable|string|max:3',
            'notes'         => 'nullable|string',
            'items'         => 'required|array|min:1',
            'items.*.product_id'  => 'nullable|exists:products,id',
            'items.*.description' => 'nullable|string',
            'items.*.quantity'    => 'required|numeric|min:0.001',
            'items.*.unit_price'  => 'required|numeric|min:0',
            'items.*.discount'    => 'nullable|numeric|min:0|max:100',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $year  = now()->year;
            $folio = 'OS-' . $year . '-' . str_pad(
                SaleOrder::withTrashed()->whereYear('created_at', $year)->count() + 1,
                4, '0', STR_PAD_LEFT
            );

            $order = SaleOrder::create([
                'folio'         => $folio,
                'customer_id'   => $validated['customer_id'],
                'warehouse_id'  => $validated['warehouse_id'],
                'created_by'    => $request->user()->id,
                'order_date'    => $validated['order_date']    ?? now()->toDateString(),
                'delivery_date' => $validated['delivery_date'] ?? null,
                'tax_rate'      => $validated['tax_rate']      ?? 16,
                'discount'      => $validated['discount']      ?? 0,
                'currency'      => $validated['currency']      ?? 'MXN',
                'notes'         => $validated['notes']         ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                $lineDiscount = $item['discount'] ?? 0;
                $base  = round($item['quantity'] * $item['unit_price'], 2);
                $total = round($base * (1 - $lineDiscount / 100), 2);
                $order->items()->create([
                    'product_id'  => $item['product_id']  ?? null,
                    'description' => $item['description'] ?? null,
                    'quantity'    => $item['quantity'],
                    'unit_price'  => $item['unit_price'],
                    'discount'    => $lineDiscount,
                    'total'       => $total,
                ]);
            }

            $order->recalculateTotals();

            return response()->json($order->load(['customer', 'warehouse', 'items.product']), 201);
        });
    }

    /* ─── Show ───────────────────────────────────────────────── */
    public function show(SaleOrder $saleOrder): JsonResponse
    {
        return response()->json(
            $saleOrder->load(['customer', 'warehouse', 'createdBy', 'items.product.category'])
        );
    }

    /* ─── Update ─────────────────────────────────────────────── */
    public function update(Request $request, SaleOrder $saleOrder): JsonResponse
    {
        if (in_array($saleOrder->status, ['despachada', 'cancelada'])) {
            return response()->json(['message' => 'Esta orden no se puede modificar.'], 422);
        }

        $validated = $request->validate([
            'customer_id'   => 'sometimes|exists:customers,id',
            'warehouse_id'  => 'sometimes|exists:warehouses,id',
            'delivery_date' => 'nullable|date',
            'tax_rate'      => 'nullable|numeric|min:0|max:100',
            'discount'      => 'nullable|numeric|min:0',
            'notes'         => 'nullable|string',
            'items'         => 'sometimes|array|min:1',
            'items.*.product_id'  => 'nullable|exists:products,id',
            'items.*.description' => 'nullable|string',
            'items.*.quantity'    => 'required_with:items|numeric|min:0.001',
            'items.*.unit_price'  => 'required_with:items|numeric|min:0',
            'items.*.discount'    => 'nullable|numeric|min:0|max:100',
        ]);

        return DB::transaction(function () use ($validated, $saleOrder) {
            $saleOrder->update(array_diff_key($validated, ['items' => null]));

            if (isset($validated['items'])) {
                $saleOrder->items()->delete();
                foreach ($validated['items'] as $item) {
                    $lineDiscount = $item['discount'] ?? 0;
                    $base  = round($item['quantity'] * $item['unit_price'], 2);
                    $total = round($base * (1 - $lineDiscount / 100), 2);
                    $saleOrder->items()->create([
                        'product_id'  => $item['product_id']  ?? null,
                        'description' => $item['description'] ?? null,
                        'quantity'    => $item['quantity'],
                        'unit_price'  => $item['unit_price'],
                        'discount'    => $lineDiscount,
                        'total'       => $total,
                    ]);
                }
                $saleOrder->recalculateTotals();
            }

            return response()->json($saleOrder->load(['customer', 'warehouse', 'items.product']));
        });
    }

    /* ─── Destroy ────────────────────────────────────────────── */
    public function destroy(SaleOrder $saleOrder): JsonResponse
    {
        if (!in_array($saleOrder->status, ['borrador', 'cancelada'])) {
            return response()->json(['message' => 'Solo se pueden eliminar órdenes en borrador o canceladas.'], 422);
        }
        $saleOrder->delete();
        return response()->json(['message' => 'Orden eliminada']);
    }

    /* ─── UpdateStatus ───────────────────────────────────────── */
    public function updateStatus(Request $request, SaleOrder $saleOrder): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:borrador,confirmada,cancelada',
        ]);

        $allowed = [
            'borrador'   => ['confirmada', 'cancelada'],
            'confirmada' => ['borrador', 'cancelada'],
        ];

        $current = $saleOrder->status;
        $next    = $request->status;

        if (!isset($allowed[$current]) || !in_array($next, $allowed[$current])) {
            return response()->json(['message' => "No se puede cambiar de '{$current}' a '{$next}'."], 422);
        }

        $saleOrder->update(['status' => $next]);
        return response()->json($saleOrder->load(['customer', 'warehouse']));
    }

    /* ─── Dispatch ───────────────────────────────────────────── */
    /**
     * Despacha la orden: genera salidas de inventario por cada ítem
     * y verifica stock suficiente antes de proceder.
     */
    public function dispatch(Request $request, SaleOrder $saleOrder): JsonResponse
    {
        if ($saleOrder->status !== 'confirmada') {
            return response()->json(['message' => 'Solo se pueden despachar órdenes confirmadas.'], 422);
        }

        $saleOrder->load('items.product');

        // Pre-validate stock for tracked items
        $errors = [];
        foreach ($saleOrder->items as $item) {
            if (!$item->product_id) continue;
            if (!($item->product->track_stock ?? true)) continue;

            $stock = Stock::where('product_id', $item->product_id)
                          ->where('warehouse_id', $saleOrder->warehouse_id)
                          ->value('quantity') ?? 0;

            if ($stock < $item->quantity) {
                $errors[] = "Stock insuficiente para '{$item->product->name}': disponible {$stock}, requerido {$item->quantity}";
            }
        }

        if (!empty($errors)) {
            return response()->json(['message' => 'Stock insuficiente.', 'errors' => $errors], 422);
        }

        return DB::transaction(function () use ($saleOrder, $request) {
            foreach ($saleOrder->items as $item) {
                if (!$item->product_id) continue;

                if ($item->product->track_stock ?? true) {
                    $this->movementService->register([
                        'type'         => 'salida',
                        'product_id'   => $item->product_id,
                        'warehouse_id' => $saleOrder->warehouse_id,
                        'quantity'     => $item->quantity,
                        'unit_cost'    => $item->unit_price,
                        'document_ref' => $saleOrder->folio,
                        'notes'        => "Despacho OS: {$saleOrder->folio}",
                        'user_id'      => $request->user()->id,
                    ]);
                }

                $item->update(['dispatched_qty' => $item->quantity]);
            }

            $saleOrder->update([
                'status'          => 'despachada',
                'dispatched_date' => now(),
            ]);

            return response()->json($saleOrder->load(['customer', 'items.product']));
        });
    }

    /* ─── PDF (Remisión) ─────────────────────────────────────── */
    public function pdf(SaleOrder $saleOrder): \Illuminate\Http\Response
    {
        $saleOrder->load(['customer', 'warehouse', 'createdBy', 'items.product.category']);

        $pdf = Pdf::loadView('pdf.sale-order', [
            'order'   => $saleOrder,
            'appName' => config('app.name'),
        ])->setPaper('letter', 'portrait');

        return $pdf->download("OS-{$saleOrder->folio}.pdf");
    }
}
