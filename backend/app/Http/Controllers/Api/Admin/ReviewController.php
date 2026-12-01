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

    // Lấy tất cả đánh giá (cả pending, approved, rejected)
    public function index()
    {
        $reviews = Review::with(['user:id,name,email,avatar', 'product:id,name'])
            ->orderBy('created_at', 'desc')
            ->paginate(15);
            
        return $this->success($reviews, 'Lấy danh sách đánh giá thành công');
    }

    // Cập nhật trạng thái (Duyệt / Từ chối)
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approved,rejected,pending'
        ]);

        $review = Review::findOrFail($id);
        $oldStatus = $review->status;
        
        $review->update(['status' => $request->status]);

        // Nếu trạng thái chuyển sang 'approved', cập nhật lại điểm trung bình của sản phẩm
        if ($request->status === 'approved' && $oldStatus !== 'approved') {
            $this->updateProductRating($review->product_id);
        }
        // Nếu trạng thái từ 'approved' chuyển sang cái khác, cũng cần cập nhật lại điểm
        elseif ($request->status !== 'approved' && $oldStatus === 'approved') {
            $this->updateProductRating($review->product_id);
        }

        return $this->success(null, 'Cập nhật trạng thái đánh giá thành công');
    }

    // Xóa đánh giá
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

    // Hàm phụ: Tính lại rating_avg và rating_count cho Product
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