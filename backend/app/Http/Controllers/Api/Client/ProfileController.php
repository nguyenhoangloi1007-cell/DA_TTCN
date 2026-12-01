<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Cloudinary\Configuration\Configuration; // Dùng thư viện lõi
use Cloudinary\Api\Upload\UploadApi;        // Dùng thư viện lõi

class ProfileController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        return $this->success($request->user(), 'Lấy thông tin thành công');
    }

    public function updateInfo(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return $this->error('Dữ liệu không hợp lệ', $validator->errors(), 422);
        }

        $user->update([
            'name' => $request->name,
            'phone' => $request->phone,
        ]);

        return $this->success($user, 'Cập nhật thông tin thành công');
    }

    public function updatePassword(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'current_password' => 'required',
            'new_password' => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return $this->error('Dữ liệu không hợp lệ', $validator->errors(), 422);
        }

        if (!Hash::check($request->current_password, $user->password)) {
            return $this->error('Mật khẩu hiện tại không chính xác', null, 400);
        }

        $user->update([
            'password' => Hash::make($request->new_password)
        ]);

        return $this->success(null, 'Đổi mật khẩu thành công');
    }

    public function updateAvatar(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'avatar' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:20480',
        ]);

        if ($validator->fails()) {
            return $this->error('Ảnh không hợp lệ hoặc quá lớn (Max 20MB)', $validator->errors(), 422);
        }

        $user = $request->user();

        try {
            // Lấy URL từ file .env
            $cloudinaryUrl = env('CLOUDINARY_URL');

            if (!$cloudinaryUrl) {
                return $this->error('Chưa cấu hình CLOUDINARY_URL trong file .env', null, 500);
            }

            // Khởi tạo cấu hình trực tiếp bằng thư viện lõi
            Configuration::instance($cloudinaryUrl);

            // Gọi API upload trực tiếp
            $uploadApi = new UploadApi();
            $result = $uploadApi->upload($request->file('avatar')->getRealPath(), [
                'folder' => 'avatars'
            ]);

            // Lấy link ảnh
            $uploadedFileUrl = $result['secure_url'];
            
            // Lưu vào DB
            $user->update(['avatar' => $uploadedFileUrl]);

            return $this->success(['avatar' => $uploadedFileUrl], 'Cập nhật ảnh đại diện thành công');

        } catch (\Exception $e) {
            Log::error('Cloudinary upload exception: ' . $e->getMessage(), [
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);
            return $this->error('Lỗi upload: ' . $e->getMessage(), null, 500);
        }
    }
}