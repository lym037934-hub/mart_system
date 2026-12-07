<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductDiscountController;
use App\Http\Controllers\PurchaseController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\SalesRecordController;
use App\Http\Controllers\StockMovementController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::post('login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('me', [AuthController::class, 'me']);
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('profile/avatar', [UserController::class, 'updateAvatar']);

    Route::get('categories', [CategoryController::class, 'index']);
    Route::get('suppliers', [SupplierController::class, 'index']);
    Route::get('products', [ProductController::class, 'index']);
    Route::get('products/{product}', [ProductController::class, 'show']);
    Route::get('product-discounts', [ProductDiscountController::class, 'index']);
    Route::get('product-discounts/{productDiscount}', [ProductDiscountController::class, 'show']);

    Route::get('sales', [SaleController::class, 'index']);
    Route::post('sales', [SaleController::class, 'store']);
    Route::get('sales/{sale}', [SaleController::class, 'show']);

    Route::middleware('admin')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::apiResource('categories', CategoryController::class)->except(['index']);
        Route::apiResource('suppliers', SupplierController::class)->except(['index']);
        Route::apiResource('products', ProductController::class)->except(['index', 'show']);
        Route::apiResource('product-discounts', ProductDiscountController::class)->except(['index', 'show']);

        Route::get('purchases', [PurchaseController::class, 'index']);
        Route::post('purchases', [PurchaseController::class, 'store']);
        Route::get('purchases/{purchase}', [PurchaseController::class, 'show']);
        Route::post('purchases/{purchase}/receive', [PurchaseController::class, 'receive']);
        Route::post('purchases/{purchase}/cancel', [PurchaseController::class, 'cancel']);

        Route::get('stock-movements', [StockMovementController::class, 'index']);
        Route::post('stock-adjustments', [StockMovementController::class, 'adjust']);
        Route::get('sales-records', [SalesRecordController::class, 'index']);
    });
});
