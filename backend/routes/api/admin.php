<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Admin\CategoryController;
use App\Http\Controllers\Api\Admin\BrandController;
use App\Http\Controllers\Api\Admin\ProductController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\Admin\OrderController;
use App\Http\Controllers\Api\Admin\ReviewController as AdminReviewController;



//get lấy danh sách  post put patch delete
Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::apiResource('categories', CategoryController::class);
    Route::apiResource('brands', BrandController::class);
    Route::apiResource('products', ProductController::class);

// ... các route cũ
Route::get('/users', [UserController::class, 'index']);
Route::put('/users/{id}/status', [UserController::class, 'updateStatus']);
Route::put('/users/{id}/role', [UserController::class, 'updateRole']);
Route::put('/users/{id}', [UserController::class, 'update']);

Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);
    Route::put('/orders/{id}/status', [OrderController::class, 'updateStatus']);
    Route::put('/orders/{id}/info', [OrderController::class, 'updateInfo']);

    Route::get('/reviews', [AdminReviewController::class, 'index']);
Route::put('/reviews/{id}/status', [AdminReviewController::class, 'updateStatus']);
Route::delete('/reviews/{id}', [AdminReviewController::class, 'destroy']);
    

    // API lấy data cho các Dropdown (Size, Màu)
    Route::get('dropdown-data', function() {
        return response()->json([
            'sizes' => \App\Models\Size::orderBy('sort_order')->get(),
            'colors' => \App\Models\Color::orderBy('sort_order')->get(),
            'categories' => \App\Models\Category::where('status','active')->get(),
            'brands' => \App\Models\Brand::where('status','active')->get(),
        ]);
    });
});