<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Client\HomeController;
use App\Http\Controllers\Api\Client\ProductController;
use App\Http\Controllers\Api\Client\CartController;
use App\Http\Controllers\Api\Client\OrderController;
use App\Http\Controllers\Api\Client\ShopController;
use App\Http\Controllers\Api\Client\ProfileController;
use App\Http\Controllers\Api\Client\MyOrderController;
use App\Http\Controllers\Api\Client\ReviewController;
use App\Http\Controllers\Api\Client\PaymentController;
use App\Http\Controllers\Api\Client\CouponController;



Route::get('home', [HomeController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'showdetail']); 
Route::get('/products/{slug}/reviews', [ReviewController::class, 'index']);
Route::get('/shop/products', [ShopController::class, 'index']);
Route::get('/shop/filters', [ShopController::class, 'filters']);

Route::post('/payment/momo/ipn', [PaymentController::class, 'momoIpn']);
Route::post('/payment/sepay/webhook', [PaymentController::class, 'sepayWebhook']);


Route::middleware('auth:sanctum')->group(function () {
    
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart/add', [CartController::class, 'add']);
    Route::put('/cart/update/{id}', [CartController::class, 'update']);
    Route::delete('/cart/remove/{id}', [CartController::class, 'remove']);
    
    Route::post('/checkout', [OrderController::class, 'checkout']);
    Route::post('/payment/momo/create', [PaymentController::class, 'createMomoPayment']);
    Route::post('/payment/sepay/create', [PaymentController::class, 'createSepayQR']);

    Route::get('/profile', [ProfileController::class, 'index']);
    Route::put('/profile/info', [ProfileController::class, 'updateInfo']);
    Route::put('/profile/password', [ProfileController::class, 'updatePassword']);
    Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar']);

    Route::get('/my-orders', [MyOrderController::class, 'index']);
    Route::get('/my-orders/{id}', [MyOrderController::class, 'show']);
    Route::post('/my-orders/{id}/cancel', [MyOrderController::class, 'cancel']);

    Route::post('/products/{slug}/reviews', [ReviewController::class, 'store']);

    Route::post('/coupons/apply', [CouponController::class, 'apply']);

    Route::get('/coupons/active', [CouponController::class, 'getActiveCoupons']);

});