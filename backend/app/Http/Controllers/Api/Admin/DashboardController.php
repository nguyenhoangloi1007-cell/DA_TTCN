<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    use ApiResponse;

    public function index()
    {
        // 1. CÁC CHỈ SỐ TỔNG QUAN (KPI)
        $totalRevenue = Order::where('status', 'delivered')->sum('total');
        $totalOrders = Order::count();
        $totalCustomers = User::whereHas('roles', function($q) {
            $q->where('name', 'customer');
        })->count();
        $totalProducts = Product::count();

    
              // 2. THỐNG KÊ ĐƠN HÀNG (Cho biểu đồ tròn)
        $deliveredOrders = Order::where('status', 'delivered')->count();
        $cancelledOrders = Order::where('status', 'cancelled')->count();
        
        // 3. DỮ LIỆU BIỂU ĐỒ CHÍNH THEO THÁNG (Revenue & Orders)
        $currentYear = date('Y');
        $monthlyData = [];
        for ($i = 1; $i <= 12; $i++) {
            $revenue = Order::where('status', 'delivered')
                ->whereYear('created_at', $currentYear)
                ->whereMonth('created_at', $i)
                ->sum('total');
            
            $orders = Order::whereYear('created_at', $currentYear)
                ->whereMonth('created_at', $i)
                ->count();

            $monthlyData[] = [
                'name' => 'Thg ' . $i,
                'revenue' => (float) $revenue,
                'orders' => $orders
            ];
        }

        // 4. DỮ LIỆU BIỂU ĐỒ SÓNG NHỎ (Sparklines - 7 ngày gần nhất)
        $sparklines = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);
            $sparklines['revenue'][] = (float) Order::whereDate('created_at', $date)->where('status', 'delivered')->sum('total');
            $sparklines['orders'][] = Order::whereDate('created_at', $date)->count();
            $sparklines['users'][] = User::whereDate('created_at', $date)->count();
            $sparklines['products'][] = Product::whereDate('created_at', $date)->count();
        }

        // 5. ĐƠN HÀNG GẦN ĐÂY
        $recentOrders = Order::orderBy('created_at', 'desc')->take(5)->get()->map(function ($order) {
            return [
                'id' => $order->order_code,
                'customer' => $order->recipient_name,
                'date' => $order->created_at->format('d/m/Y'),
                'total' => (float) $order->total,
                'status' => $order->status,
            ];
        });

        return $this->success([
            'kpi' => [
                'revenue' => (float) $totalRevenue,
                'orders' => $totalOrders,
                'customers' => $totalCustomers,
                'products' => $totalProducts,
            ],
            'sparklines' => $sparklines,
            'monthly_chart' => $monthlyData,
            'order_stats' => [
                'delivered' => $deliveredOrders,
                'cancelled' => $cancelledOrders
            ],
            'recent_orders' => $recentOrders
        ], 'Lấy dữ liệu thống kê thành công');
    }
}