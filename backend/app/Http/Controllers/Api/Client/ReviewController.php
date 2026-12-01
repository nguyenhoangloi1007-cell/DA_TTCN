<?php
namespace App\Http\Controllers\Api\Client;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Product;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    use ApiResponse;

    // Lấy danh sách đánh giá đã duyệt của 1 sản phẩm
    public function index($slug)
    {
        $product = Product::where('slug', $slug)->firstOrFail();

        // Lấy tất cả đánh giá đã duyệt, mới nhất xếp trước
        $reviews = Review::with(['user:id,name,avatar']) // Chỉ lấy id, name, avatar của user
            ->where('product_id', $product->id)
            ->where('status', 'approved')
            ->orderBy('created_at', 'desc')
            ->get();

        return $this->success($reviews, 'Lấy danh sách đánh giá thành công');
    }

    // Gửi đánh giá mới
    public function store(Request $request, $slug)
    {
        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'content' => 'required|string|max:1000',
        ]);

        $product = Product::where('slug', $slug)->firstOrFail();
        $user = $request->user();

        // Kiểm tra xem user đã đánh giá sản phẩm này chưa (Mỗi người chỉ đánh giá 1 lần)
        $existingReview = Review::where('product_id', $product->id)->where('user_id', $user->id)->first();
        if ($existingReview) {
            return $this->error('Bạn đã đánh giá sản phẩm này rồi.', null, 400);
        }

        $review = Review::create([
            'product_id' => $product->id,
            'user_id' => $user->id,
            'rating' => $request->rating,
            'content' => $request->content,
            'status' => 'pending', // Mặc định là chờ duyệt
        ]);

        return $this->success($review, 'Gửi đánh giá thành công. Vui lòng chờ quản trị viên duyệt!');
    }
}