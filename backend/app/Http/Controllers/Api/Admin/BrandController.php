<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BrandRequest;
use App\Models\Brand;
use App\Traits\ApiResponse;
use Illuminate\Support\Str;

class BrandController extends Controller
{
    use ApiResponse;

    public function index()
    {
         $brands = Brand::orderBy('id', 'desc')->get();
        return $this->success($brands, 'Lấy danh sách thương hiệu thành công');
    }

    public function store(BrandRequest $request)
    {
        $data = $request->validated();
        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['name']) . '-' . Str::random(5);
        }
        $brand = Brand::create($data);
        return $this->success($brand, 'Thêm thương hiệu thành công', 201);
    }

    public function show(Brand $brand)
    {
        return $this->success($brand, 'Lấy chi tiết thương hiệu thành công');
    }

    public function update(BrandRequest $request, Brand $brand)
    {
        $data = $request->validated();
        if (empty($data['slug']) && $data['name'] !== $brand->name) {
            $data['slug'] = Str::slug($data['name']) . '-' . Str::random(5);
        }
        $brand->update($data);
        return $this->success($brand, 'Cập nhật thương hiệu thành công');
    }

    public function destroy(Brand $brand)
    {
        $brand->delete();
        return $this->success(null, 'Xóa thương hiệu thành công');
    }
}