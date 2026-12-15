<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Product;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    use ApiResponse;

    // Lấy tất cả đánh giá (có tìm kiếm & lọc)
    public function index(Request $request)
    {
        $query = Review::with(['user:id,name,email,avatar', 'product:id,name']);

        // 1. Tìm kiếm theo Tên Khách Hàng hoặc Tên Sản Phẩm
        if ($request->has('keyword') && $request->keyword != '') {
            $keyword = trim($request->keyword);
            $query->where(function($q) use ($keyword) {
                $q->whereHas('user', function($qu) use ($keyword) {
                    $qu->where('name', 'like', "%{$keyword}%");
                })->orWhereHas('product', function($qp) use ($keyword) {
                    $qp->where('name', 'like', "%{$keyword}%");
                });
            });
        }

        // 2. Lọc theo Số Sao (1 - 5)
        if ($request->has('rating') && $request->rating != '') {
            $query->where('rating', $request->rating);
        }

        $reviews = $query->orderBy('created_at', 'desc')->paginate(15);
            
        return $this->success($reviews, 'Lấy danh sách đánh giá thành công');
    }

    // Cập nhật trạng thái (Duyệt / Từ chối)
    public function updateStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:approved,rejected,pending']);
        $review = Review::findOrFail($id);
        $oldStatus = $review->status;
        $review->update(['status' => $request->status]);

        if ($request->status === 'approved' || $oldStatus === 'approved') {
            $this->updateProductRating($review->product_id);
        }
        return $this->success(null, 'Cập nhật trạng thái đánh giá thành công');
    }

    public function destroy($id)
    {
        $review = Review::findOrFail($id);
        $productId = $review->product_id;
        $wasApproved = $review->status === 'approved';
        $review->delete();

        if ($wasApproved) {
            $this->updateProductRating($productId);
        }
        return $this->success(null, 'Xóa đánh giá thành công');
    }

    private function updateProductRating($productId)
    {
        $product = Product::find($productId);
        if ($product) {
            $approvedReviews = Review::where('product_id', $productId)->where('status', 'approved');
            $count = $approvedReviews->count();
            $avg = $count > 0 ? $approvedReviews->avg('rating') : 0;

            $product->update([
                'rating_count' => $count,
                'rating_avg' => round($avg, 2)
            ]);
        }
    }
}