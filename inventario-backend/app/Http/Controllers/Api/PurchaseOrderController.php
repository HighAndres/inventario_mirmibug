<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Movement;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Stock;
use App\Services\MovementService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Barryvdh\DomPDF\Facade\Pdf;

class PurchaseOrderController extends Controller
{
    public function __construct(private MovementService $movementService) {}

    public function index(Request $request): JsonResponse
    {
        $orders = PurchaseOrder::with(['supplier', 'warehouse', 'createdBy'])
            ->withCount('items')
            ->when($request->supplier_id, fn($q, $id) => $q->where('supplier_id', $id))
            ->when($request->status,      fn($q, $s)  => $q->where('status', $s))
            ->when($request->from,        fn($q, $d)  => $q->whereDate('created_at', '>=', $d))
            ->when($request->to,          fn($q, $d)  => $q->whereDate('created_at', '<=', $d))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json($orders);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'supplier_id'   => 'required|exists:suppliers,id',
            'warehouse_id'  => 'required|exists:warehouses,id',
            'expected_date' => 'nullable|date',
            'tax_rate'      => 'nullable|numeric|min:0|max:100',
            'currency'      => 'nullable|string|max:3',
            'notes'         => 'nullable|string',
            'items'         => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity'   => 'required|numeric|min:0.001',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $year  = now()->year;
            $folio = 'OC-' . $year . '-' . str_pad(
                PurchaseOrder::withTrashed()->whereYear('created_at', $year)->count() + 1,
                4, '0', STR_PAD_LEFT
            );

            $order = PurchaseOrder::create([
                'folio'        => $folio,
                'supplier_id'  => $validated['supplier_id'],
                'warehouse_id' => $validated['warehouse_id'],
                'created_by'   => $request->user()->id,
                'expected_date'=> $validated['expected_date'] ?? null,
                'tax_rate'     => $validated['tax_rate']     ?? 16,
                'currency'     => $validated['currency']     ?? 'MXN',
                'notes'        => $validated['notes']        ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                $total = round($item['quantity'] * $item['unit_price'], 2);
                $order->items()->create([
                    'product_id' => $item['product_id'],
                    'quantity'   => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total'      => $total,
                ]);
            }

            $order->recalculateTotals();

            return response()->json($order->load(['supplier', 'warehouse', 'items.product']), 201);
        });
    }

    public function show(PurchaseOrder $purchaseOrder): JsonResponse
    {
        return response()->json(
            $purchaseOrder->load(['supplier', 'warehouse', 'createdBy', 'items.product.category'])
        );
    }

    public function update(Request $request, PurchaseOrder $purchaseOrder): JsonResponse
    {
        if (in_array($purchaseOrder->status, ['recibida', 'cancelada'])) {
            return response()->json(['message' => 'Esta orden no se puede modificar.'], 422);
        }

        $validated = $request->validate([
            'status'        => 'sometimes|in:borrador,enviada,confirmada,cancelada',
            'expected_date' => 'nullable|date',
            'notes'         => 'nullable|string',
            'items'         => 'sometimes|array|min:1',
            'items.*.product_id' => 'required_with:items|exists:products,id',
            'items.*.quantity'   => 'required_with:items|numeric|min:0.001',
            'items.*.unit_price' => 'required_with:items|numeric|min:0',
        ]);

        return DB::transaction(function () use ($validated, $purchaseOrder) {
            $purchaseOrder->update(array_diff_key($validated, ['items' => null]));

            if (isset($validated['items'])) {
                $purchaseOrder->items()->delete();
                foreach ($validated['items'] as $item) {
                    $purchaseOrder->items()->create([
                        'product_id' => $item['product_id'],
                        'quantity'   => $item['quantity'],
                        'unit_price' => $item['unit_price'],
                        'total'      => round($item['quantity'] * $item['unit_price'], 2),
                    ]);
                }
                $purchaseOrder->recalculateTotals();
            }

            return response()->json($purchaseOrder->load(['supplier', 'warehouse', 'items.product']));
        });
    }

    /**
     * Actualiza el estado de la orden (borrador → enviada → confirmada → cancelada).
     */
    public function updateStatus(Request $request, PurchaseOrder $purchaseOrder): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:borrador,enviada,confirmada,cancelada',
        ]);

        $allowed = [
            'borrador'  => ['enviada', 'cancelada'],
            'enviada'   => ['confirmada', 'cancelada'],
            'confirmada'=> ['cancelada'],
        ];

        $current = $purchaseOrder->status;
        $next    = $request->status;

        if (!isset($allowed[$current]) || !in_array($next, $allowed[$current])) {
            return response()->json(['message' => "No se puede cambiar de '{$current}' a '{$next}'."], 422);
        }

        $purchaseOrder->update(['status' => $next]);
        return response()->json($purchaseOrder->load(['supplier', 'warehouse']));
    }

    /**
     * Marcar como recibida: genera entrada de inventario por cada ítem.
     */
    public function receive(Request $request, PurchaseOrder $purchaseOrder): JsonResponse
    {
        if (!in_array($purchaseOrder->status, ['enviada', 'confirmada'])) {
            return response()->json(['message' => 'Solo se pueden recibir órdenes enviadas o confirmadas.'], 422);
        }

        return DB::transaction(function () use ($purchaseOrder, $request) {
            $purchaseOrder->load('items.product');

            foreach ($purchaseOrder->items as $item) {
                if (!($item->product->track_stock ?? true)) {
                    $item->update(['received_qty' => $item->quantity]);
                    continue;
                }

                $this->movementService->register([
                    'type'         => 'entrada',
                    'product_id'   => $item->product_id,
                    'warehouse_id' => $purchaseOrder->warehouse_id,
                    'quantity'     => $item->quantity,
                    'unit_cost'    => $item->unit_price,
                    'document_ref' => $purchaseOrder->folio,
                    'notes'        => "Recepción OC: {$purchaseOrder->folio}",
                    'user_id'      => $request->user()->id,
                ]);
                $item->update(['received_qty' => $item->quantity]);
            }

            $purchaseOrder->update([
                'status'        => 'recibida',
                'received_date' => now(),
            ]);

            return response()->json($purchaseOrder->load(['supplier', 'items.product']));
        });
    }

    /**
     * Genera el PDF de la orden de compra.
     */
    public function pdf(PurchaseOrder $purchaseOrder): \Illuminate\Http\Response
    {
        $purchaseOrder->load(['supplier', 'warehouse', 'createdBy', 'items.product.category']);

        $pdf = Pdf::loadView('pdf.purchase-order', [
            'order'   => $purchaseOrder,
            'appName' => config('app.name'),
        ])->setPaper('letter', 'portrait');

        return $pdf->download("OC-{$purchaseOrder->folio}.pdf");
    }
}
