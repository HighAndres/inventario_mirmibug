<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\MovementController;
use App\Http\Controllers\Api\WarehouseController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ImportController;
use App\Http\Controllers\Api\AlertController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\PurchaseOrderController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\SaleOrderController;
use App\Http\Middleware\CheckAbility;

/*
|--------------------------------------------------------------------------
| API Routes — Mirmi Inventario
|--------------------------------------------------------------------------
|
| Niveles de acceso:
|   - Público         : login (con rate limiting)
|   - Autenticado     : ver inventario, dashboard, reportes
|   - operate-orders  : almacenista+ (movimientos, recibir/despachar órdenes)
|   - manage-*        : admin+ (crear, editar, eliminar)
|   - manage-users    : superadmin (gestión de usuarios)
|
*/

// ── Público ──────────────────────────────────────────────────
Route::prefix('v1')->middleware('throttle:10,1')->group(function () {
    Route::post('auth/login', [AuthController::class, 'login']);
});

// ── Autenticado (todos los roles activos) ────────────────────
Route::prefix('v1')->middleware('auth:sanctum')->group(function () {

    // Auth
    Route::get('auth/me',      [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    // Dashboard y reportes (solo lectura)
    Route::get('dashboard',         [DashboardController::class, 'index']);
    Route::get('reports/valuation', [ReportController::class, 'valuation']);
    Route::get('reports/movements', [ReportController::class, 'movements']);
    Route::get('reports/rotation',  [ReportController::class, 'rotation']);
    Route::get('alerts/critical',   [AlertController::class, 'critical']);

    // Lectura de catálogos
    Route::get('products',               [ProductController::class, 'index']);
    Route::get('products/{product}',     [ProductController::class, 'show']);
    Route::get('categories',             [CategoryController::class, 'index']);
    Route::get('categories/{category}',  [CategoryController::class, 'show']);
    Route::get('warehouses',             [WarehouseController::class, 'index']);
    Route::get('warehouses/{warehouse}', [WarehouseController::class, 'show']);
    Route::get('suppliers',              [SupplierController::class, 'index']);
    Route::get('suppliers/{supplier}',   [SupplierController::class, 'show']);
    Route::get('customers',              [CustomerController::class, 'index']);
    Route::get('customers/{customer}',   [CustomerController::class, 'show']);

    // Lectura de órdenes y movimientos
    Route::get('purchase-orders',                 [PurchaseOrderController::class, 'index']);
    Route::get('purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'show']);
    Route::get('sale-orders',                     [SaleOrderController::class, 'index']);
    Route::get('sale-orders/{saleOrder}',         [SaleOrderController::class, 'show']);
    Route::get('movements',                       [MovementController::class, 'index']);
    Route::get('movements/{movement}',            [MovementController::class, 'show']);

    // Usuarios — solo superadmin lee la lista
    Route::get('users', [UserController::class, 'index'])
        ->middleware(CheckAbility::class.':manage-users');
});

// ── Almacenista+ (registrar movimientos) ─────────────────────
Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':create-movements'])->group(function () {
    Route::post('movements', [MovementController::class, 'store']);
});

// ── Almacenista+ (operar órdenes — recibir/despachar) ────────
Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':operate-orders'])->group(function () {
    Route::post('purchase-orders/{purchaseOrder}/receive', [PurchaseOrderController::class, 'receive']);
    Route::patch('purchase-orders/{purchaseOrder}/status', [PurchaseOrderController::class, 'updateStatus']);
    Route::post('sale-orders/{saleOrder}/dispatch',        [SaleOrderController::class, 'dispatch']);
    Route::patch('sale-orders/{saleOrder}/status',         [SaleOrderController::class, 'updateStatus']);
});

// ── Admin+ (catálogos) ────────────────────────────────────────
Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':manage-products'])->group(function () {
    Route::post('products',             [ProductController::class, 'store']);
    Route::put('products/{product}',    [ProductController::class, 'update']);
    Route::delete('products/{product}', [ProductController::class, 'destroy']);
});

Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':manage-categories'])->group(function () {
    Route::post('categories',                       [CategoryController::class, 'store']);
    Route::put('categories/{category}',             [CategoryController::class, 'update']);
    Route::delete('categories/{category}',          [CategoryController::class, 'destroy']);
    Route::post('categories/{category}/attributes', [CategoryController::class, 'storeAttribute']);
});

Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':manage-warehouses'])->group(function () {
    Route::post('warehouses',              [WarehouseController::class, 'store']);
    Route::put('warehouses/{warehouse}',   [WarehouseController::class, 'update']);
    Route::delete('warehouses/{warehouse}',[WarehouseController::class, 'destroy']);
});

Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':manage-suppliers'])->group(function () {
    Route::post('suppliers',             [SupplierController::class, 'store']);
    Route::put('suppliers/{supplier}',   [SupplierController::class, 'update']);
    Route::delete('suppliers/{supplier}',[SupplierController::class, 'destroy']);
});

Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':manage-customers'])->group(function () {
    Route::post('customers',             [CustomerController::class, 'store']);
    Route::put('customers/{customer}',   [CustomerController::class, 'update']);
    Route::delete('customers/{customer}',[CustomerController::class, 'destroy']);
});

Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':manage-orders'])->group(function () {
    Route::post('purchase-orders',                    [PurchaseOrderController::class, 'store']);
    Route::put('purchase-orders/{purchaseOrder}',     [PurchaseOrderController::class, 'update']);
    Route::delete('purchase-orders/{purchaseOrder}',  [PurchaseOrderController::class, 'destroy']);
    Route::get('purchase-orders/{purchaseOrder}/pdf', [PurchaseOrderController::class, 'pdf']);

    Route::post('sale-orders',               [SaleOrderController::class, 'store']);
    Route::put('sale-orders/{saleOrder}',    [SaleOrderController::class, 'update']);
    Route::delete('sale-orders/{saleOrder}', [SaleOrderController::class, 'destroy']);
    Route::get('sale-orders/{saleOrder}/pdf',[SaleOrderController::class, 'pdf']);
});

Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':manage-import'])->group(function () {
    Route::get('import/template', [ImportController::class, 'template']);
    Route::post('import/preview', [ImportController::class, 'preview']);
    Route::post('import/confirm', [ImportController::class, 'import']);
});

Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':manage-alerts'])->group(function () {
    Route::post('alerts/send-now', [AlertController::class, 'sendNow']);
});

// ── Superadmin (gestión de usuarios) ─────────────────────────
Route::prefix('v1')->middleware(['auth:sanctum', CheckAbility::class.':manage-users'])->group(function () {
    Route::post('users',          [UserController::class, 'store']);
    Route::put('users/{user}',    [UserController::class, 'update']);
    Route::delete('users/{user}', [UserController::class, 'destroy']);
});
