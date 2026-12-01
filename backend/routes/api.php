<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes — Version 1
|--------------------------------------------------------------------------
| Tất cả endpoint đều có prefix /api/v1/
*/

Route::prefix('v1')->group(function () {

    // Auth routes (public)
    require __DIR__ . '/api/auth.php';
    require __DIR__ . '/api/admin.php'; // <-- Thêm dòng này
    require __DIR__ . '/api/client.php'; // <-- Thêm dòng này


    // Client routes — sẽ viết ở phần sau
    // require __DIR__ . '/api/client.php';

    // Admin routes — sẽ viết ở phần sau
    // require __DIR__ . '/api/admin.php';
});