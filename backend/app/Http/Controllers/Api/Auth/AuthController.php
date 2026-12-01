<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\Cart;
use App\Models\User;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    use ApiResponse;

    /**
     * POST /api/v1/auth/register
     */
    public function register(RegisterRequest $request)
    {
        try {
            $user = DB::transaction(function () use ($request) {
                // Tạo user
                $user = User::create([
                    'name'     => $request->name,
                    'email'    => $request->email,
                    'password' => $request->password,   // 'hashed' cast tự hash
                    'phone'    => $request->phone,
                    'status'   => 'active',
                ]);

                // Gán role customer
                $user->assignRole('customer');

                // Tạo giỏ hàng trống
                Cart::create(['user_id' => $user->id]);

                return $user;
            });

            // Tạo token
            $token = $user->createToken('auth_token')->plainTextToken;

            return $this->success([
                'user'       => new UserResource($user->load('roles')),
                'token'      => $token,
                'token_type' => 'Bearer',
            ], 'Đăng ký thành công', 201);

        } catch (\Throwable $e) {
            return $this->error('Đăng ký thất bại: ' . $e->getMessage(), null, 500);
        }
    }

    /**
     * POST /api/v1/auth/login
     */
    public function login(LoginRequest $request)
    {
        $user = User::where('email', $request->email)->first();

        // Không tiết lộ email tồn tại hay không (bảo mật)
        if (!$user || !Hash::check($request->password, $user->password)) {
            return $this->error('Email hoặc mật khẩu không đúng', null, 401);
        }

        if ($user->status === 'locked') {
            return $this->error('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.', null, 403);
        }

        // Xóa token cũ (1 phiên đăng nhập / thiết bị)
        $user->tokens()->delete();

        $token = $user->createToken('auth_token')->plainTextToken;

        return $this->success([
            'user'       => new UserResource($user->load('roles')),
            'token'      => $token,
            'token_type' => 'Bearer',
        ], 'Đăng nhập thành công');
    }

    /**
     * POST /api/v1/auth/logout
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return $this->success(null, 'Đăng xuất thành công');
    }

    /**
     * GET /api/v1/auth/me
     */
    public function me(Request $request)
    {
        return $this->success(
            new UserResource($request->user()->load('roles')),
            'Lấy thông tin thành công'
        );
    }
}