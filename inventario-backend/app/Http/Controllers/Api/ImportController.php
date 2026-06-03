<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\Stock;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ImportController extends Controller
{
    /**
     * Descarga la plantilla Excel de ejemplo como JSON para que el frontend
     * la renderice y el usuario sepa qué columnas enviar.
     */
    public function template(): JsonResponse
    {
        return response()->json([
            'columns' => [
                ['key' => 'name',        'label' => 'Nombre *',       'example' => 'Cable HDMI 2m',  'required' => true],
                ['key' => 'sku',         'label' => 'SKU *',          'example' => 'CAB-HDMI-2M',    'required' => true],
                ['key' => 'category',    'label' => 'Categoría *',    'example' => 'Electrónica',    'required' => true],
                ['key' => 'barcode',     'label' => 'Código Barras',  'example' => '7501234567890',  'required' => false],
                ['key' => 'cost_price',  'label' => 'Precio Costo',   'example' => '120.50',         'required' => false],
                ['key' => 'sale_price',  'label' => 'Precio Venta',   'example' => '199.00',         'required' => false],
                ['key' => 'unit',        'label' => 'Unidad',         'example' => 'unidad',         'required' => false],
                ['key' => 'min_stock',   'label' => 'Stock Mínimo',   'example' => '5',              'required' => false],
                ['key' => 'stock',       'label' => 'Stock Inicial',  'example' => '50',             'required' => false],
                ['key' => 'description', 'label' => 'Descripción',    'example' => 'Cable de 2 metros', 'required' => false],
            ],
        ]);
    }

    /**
     * Procesa el array de filas enviado desde el frontend (ya parseado por SheetJS).
     * Retorna preview con errores de validación antes de confirmar.
     */
    public function preview(Request $request): JsonResponse
    {
        $rows = $request->validate([
            'rows'   => 'required|array|min:1|max:1000',
            'rows.*' => 'array',
        ])['rows'];

        $categories = Category::pluck('id', 'name')->toArray();
        $skus       = Product::pluck('sku')->toArray();

        $results = [];
        $seenSkus = [];

        foreach ($rows as $i => $row) {
            $rowNum = $i + 2; // fila Excel (2 = primera fila de datos)
            $errors = [];

            $name    = trim($row['name']    ?? '');
            $sku     = strtoupper(trim($row['sku'] ?? ''));
            $catName = trim($row['category'] ?? '');

            if (empty($name))    $errors[] = 'Nombre requerido';
            if (empty($sku))     $errors[] = 'SKU requerido';
            if (empty($catName)) $errors[] = 'Categoría requerida';

            if ($sku && in_array($sku, $skus))   $errors[] = "SKU '$sku' ya existe";
            if ($sku && in_array($sku, $seenSkus)) $errors[] = "SKU '$sku' duplicado en el archivo";
            if (!empty($sku)) $seenSkus[] = $sku;

            $categoryId = null;
            if ($catName) {
                $categoryId = $categories[$catName] ?? null;
                if (!$categoryId) $errors[] = "Categoría '$catName' no encontrada";
            }

            $results[] = [
                'row'         => $rowNum,
                'name'        => $name,
                'sku'         => $sku,
                'category'    => $catName,
                'category_id' => $categoryId,
                'barcode'     => trim($row['barcode'] ?? '') ?: null,
                'cost_price'  => is_numeric($row['cost_price'] ?? '') ? (float) $row['cost_price'] : 0,
                'sale_price'  => is_numeric($row['sale_price'] ?? '') ? (float) $row['sale_price'] : 0,
                'unit'        => trim($row['unit'] ?? '') ?: 'unidad',
                'min_stock'   => is_numeric($row['min_stock'] ?? '') ? (int) $row['min_stock'] : 0,
                'stock'       => is_numeric($row['stock'] ?? '') ? (float) $row['stock'] : 0,
                'description' => trim($row['description'] ?? '') ?: null,
                'errors'      => $errors,
                'valid'       => empty($errors),
            ];
        }

        $validCount   = collect($results)->where('valid', true)->count();
        $invalidCount = collect($results)->where('valid', false)->count();

        return response()->json([
            'summary' => [
                'total'   => count($results),
                'valid'   => $validCount,
                'invalid' => $invalidCount,
            ],
            'rows' => $results,
        ]);
    }

    /**
     * Confirma e inserta los productos válidos.
     */
    public function import(Request $request): JsonResponse
    {
        $rows = $request->validate([
            'rows'           => 'required|array|min:1',
            'warehouse_id'   => 'nullable|exists:warehouses,id',
        ])['rows'];

        $warehouseId = $request->warehouse_id;
        $imported = 0;
        $errors   = [];

        DB::transaction(function () use ($rows, $warehouseId, &$imported, &$errors) {
            foreach ($rows as $row) {
                if (! ($row['valid'] ?? false)) continue;

                try {
                    $product = Product::create([
                        'name'        => $row['name'],
                        'sku'         => $row['sku'],
                        'barcode'     => $row['barcode'] ?? null,
                        'description' => $row['description'] ?? null,
                        'category_id' => $row['category_id'],
                        'cost_price'  => $row['cost_price']  ?? 0,
                        'sale_price'  => $row['sale_price']  ?? 0,
                        'unit'        => $row['unit']        ?? 'unidad',
                        'min_stock'   => $row['min_stock']   ?? 0,
                    ]);

                    // Stock inicial en el almacén seleccionado
                    if ($warehouseId && ($row['stock'] ?? 0) > 0) {
                        Stock::create([
                            'product_id'   => $product->id,
                            'warehouse_id' => $warehouseId,
                            'quantity'     => $row['stock'],
                        ]);
                    }

                    $imported++;
                } catch (\Exception $e) {
                    $errors[] = "Fila {$row['row']}: " . $e->getMessage();
                }
            }
        });

        return response()->json([
            'imported' => $imported,
            'errors'   => $errors,
            'message'  => "$imported productos importados correctamente.",
        ]);
    }
}
