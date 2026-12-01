<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    use ApiResponse;

    // Lấy danh sách người dùng
    public function index(Request $request)
    {
        $query = User::with('roles')->orderBy('created_at', 'desc');

        // Tìm kiếm theo tên hoặc email
        if ($request->has('keyword') && $request->keyword != '') {
            $kw = $request->keyword;
            $query->where(function($q) use ($kw) {
                $q->where('name', 'like', "%{$kw}%")
                  ->orWhere('email', 'like', "%{$kw}%");
            });
        }

        $users = $query->paginate(10);

        // Format lại dữ liệu trả về cho gọn
        $users->getCollection()->transform(function ($user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'status' => $user->status,
                'role' => $user->roles->first()?->name ?? 'customer', // Lấy tên role đầu tiên
                'created_at' => $user->created_at->format('d/m/Y'),
            ];
        });

        return $this->success($users, 'Lấy danh sách người dùng thành công');
    }

    // Khóa / Mở khóa tài khoản
    public function updateStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:active,locked']);
        
        $user = User::findOrFail($id);

        // Không cho phép tự khóa chính mình
        if ($user->id === $request->user()->id) {
            return $this->error('Bạn không thể tự khóa tài khoản của chính mình!', null, 400);
        }

        $user->update(['status' => $request->status]);

        $msg = $request->status === 'locked' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản';
        return $this->success($user, $msg);
    }

    // Thay đổi quyền (Role)
    public function updateRole(Request $request, $id)
    {
        $request->validate(['role' => 'required|in:admin,customer']);
        
        $user = User::findOrFail($id);

        // Không cho phép tự giáng chức chính mình
        if ($user->id === $request->user()->id) {
            return $this->error('Bạn không thể tự thay đổi quyền của chính mình!', null, 400);
        }

        // Đồng bộ role mới (xóa role cũ, thêm role mới)
        $user->syncRoles([$request->role]);

        return $this->success(null, 'Cập nhật quyền thành công');

        
    }
        // Cập nhật thông tin người dùng
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            // Kiểm tra email không được trùng với người khác (trừ chính user này)
            'email' => 'required|email|max:255|unique:users,email,' . $id,
            'phone' => 'nullable|string|max:20',
        ]);

        $user->update([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
        ]);

        return $this->success($user, 'Cập nhật thông tin thành công');
    }
}