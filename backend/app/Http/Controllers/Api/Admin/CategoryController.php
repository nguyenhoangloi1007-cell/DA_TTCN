<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CategoryRequest;
use App\Models\Category;
use App\Traits\ApiResponse;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    use ApiResponse;

    public function index()
    {
        $categories = Category::with('parent')->orderBy('sort_order')->get();
        return $this->success($categories, 'Lấy danh sách danh mục thành công');
    }

    public function store(CategoryRequest $request)
    {
        $data = $request->validated();
        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['name']) . '-' . Str::random(5);
        }
        $category = Category::create($data);
        return $this->success($category, 'Thêm danh mục thành công', 201);
    }

    public function show(Category $category)
    {
        return $this->success($category->load('parent'), 'Lấy chi tiết danh mục thành công');
    }

    public function update(CategoryRequest $request, Category $category)
    {
        $data = $request->validated();
        if (empty($data['slug']) && $data['name'] !== $category->name) {
            $data['slug'] = Str::slug($data['name']) . '-' . Str::random(5);
        }
        $category->update($data);
        return $this->success($category, 'Cập nhật danh mục thành công');
    }

    public function destroy(Category $category)
    {
        // Kiểm tra xem danh mục có sản phẩm không trước khi xóa
        if ($category->products()->count() > 0) {
            return $this->error('Không thể xóa danh mục đang chứa sản phẩm', null, 400);
        }
        $category->delete(); // Sử dụng SoftDeletes
        return $this->success(null, 'Xóa danh mục thành công');
    }
}