import { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownRight, DollarSign, ShoppingBag, Users, Box, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { adminApi } from '../../api/adminApi';
import { Link } from 'react-router-dom';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartTab, setChartTab] = useState('revenue'); // 'revenue' hoặc 'orders'

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await adminApi.getDashboardStats();
        setData(res.data);
      } catch (error) {
        console.error("Lỗi lấy dữ liệu thống kê", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-[60vh]"><Loader2 className="animate-spin text-ink-900" size={40} /></div>;
  }

  if (!data) return <div className="text-center py-20">Không có dữ liệu thống kê.</div>;

  const { kpi, sparklines, monthly_chart, order_stats, recent_orders } = data;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };

  // Component vẽ biểu đồ sóng nhỏ (Sparkline)
  const Sparkline = ({ data, color, dataKey = 'value' }) => {
    const chartData = data.map((val, idx) => ({ id: idx, value: val }));
    return (
      <div className="h-10 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="100%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#gradient-${color})`} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  };

  // Hàm render Badge trạng thái đơn hàng
  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <span className="text-black-500 bg-black-50 px-2 py-1 rounded text-xs font-bold">Chờ xử lý</span>;
      case 'confirmed': return <span className="text-black-500 bg-black-50 px-2 py-1 rounded text-xs font-bold">Đã xác nhận</span>;
      case 'shipping': return <span className="text-black-500 bg-black-50 px-2 py-1 rounded text-xs font-bold">Đang giao</span>;
      case 'delivered': return <span className="text-green-600 bg-black-50 px-2 py-1 rounded text-xs font-bold">Đã giao</span>;
      case 'cancelled': return <span className="text-red-500 bg-black-50 px-2 py-1 rounded text-xs font-bold">Đã hủy</span>;
      default: return <span className="text-gray-500 bg-gray-50 px-2 py-1 rounded text-xs font-bold">{status}</span>;
    }
  };

  // Dữ liệu cho biểu đồ tròn (Order Statistics)
  const pieData = [
    { name: 'Đã giao', value: order_stats.delivered },
    { name: 'Đã hủy', value: order_stats.cancelled },
  ];
  const COLORS = ['#10b981', '#ef4444']; // Xanh lá (Đã giao) và Đỏ (Đã hủy)

  return (
    <div className="max-w-7xl mx-auto pb-10">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Thống Kê</h1>
      </div>

      {/* 1. HÀNG TRÊN CÙNG: 4 THẺ KPI CÓ SPARKLINE */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {/* Thẻ 1: Doanh thu */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)]">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng Doanh Thu</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(kpi.revenue)}</h3>
            </div>
            
          </div>
          
        </div>

        {/* Thẻ 2: Khách hàng */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)]">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Khách Hàng</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{kpi.customers}</h3>
            </div>
          
          </div>
         
      
        </div>

        {/* Thẻ 3: Đơn hàng */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)]">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Đơn Hàng</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{kpi.orders}</h3>
            </div>
            
          </div>
        </div>

        {/* Thẻ 4: Sản phẩm */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)]">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Sản Phẩm</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{kpi.products}</h3>
            </div>
          
          </div>
      
        </div>
      </div>

      {/* 2. HÀNG GIỮA: BIỂU ĐỒ CHÍNH & BIỂU ĐỒ TRÒN */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* Cột Trái (Chiếm 2 phần): Biểu đồ doanh thu */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Biểu đồ</h2>
              <p className="text-xs text-gray-500">Hiệu suất hàng tháng của năm hiện tại</p>
            </div>
            {/* Nút Toggle Doanh Thu / Đơn Hàng */}
            <div className="flex bg-gray-100 p-1 rounded-lg">
              <button 
                onClick={() => setChartTab('revenue')}
                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${chartTab === 'revenue' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
              >
                Doanh thu
              </button>
              <button 
                onClick={() => setChartTab('orders')}
                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${chartTab === 'orders' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
              >
                Đơn hàng
              </button>
            </div>
          </div>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly_chart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMain" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartTab === 'revenue' ? '#10b981' : '#3b82f6'} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={chartTab === 'revenue' ? '#10b981' : '#3b82f6'} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis 
                  axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }}
                  tickFormatter={(val) => chartTab === 'revenue' ? `${val / 1000000}M` : val}
                />
                <CartesianGrid vertical={false} stroke="#f3f4f6" />
                <Tooltip 
                  formatter={(value) => [
                    chartTab === 'revenue' ? formatCurrency(value) : `${value} đơn`, 
                    chartTab === 'revenue' ? 'Doanh thu' : 'Đơn hàng'
                  ]}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey={chartTab} 
                  stroke={chartTab === 'revenue' ? '#10b981' : '#3b82f6'} 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorMain)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cột Phải (Chiếm 1 phần): Thống kê Đơn hàng */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm h-full flex flex-col">
            <h2 className="text-lg font-bold text-gray-900 mb-1">Thống kê Đơn hàng</h2>
            <p className="text-xs text-gray-500 mb-4">Trạng thái đơn hàng</p>
            
            <div className="flex-1 relative flex justify-center items-center min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                    label={({ percent }) => (percent > 0 ? `${(percent * 100).toFixed(0)}%` : '')}
                    labelLine={false}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name) => {
                      const total = order_stats.delivered + order_stats.cancelled;
                      const percent = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                      return [`${value} đơn (${percent}%)`, name];
                    }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                  />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Chữ ở giữa biểu đồ tròn */}
              <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-gray-900">{order_stats.delivered + order_stats.cancelled}</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest">Đơn hàng</span>
              </div>
            </div>

            {/* Chú thích (Legend) */}
            <div className="mt-4 space-y-3 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#10b981]"></div>
                  <span className="text-gray-600">Đã giao</span>
                </div>
                <span className="font-bold">{order_stats.delivered}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ef4444]"></div>
                  <span className="text-gray-600">Đã hủy</span>
                </div>
                <span className="font-bold">{order_stats.cancelled}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 3. HÀNG DƯỚI CÙNG: ĐƠN HÀNG MỚI */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mt-6">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900">Đơn hàng mới nhất</h2>
          <Link to="/admin/orders" className="text-sm text-black-600 font-semibold hover:underline">Xem tất cả</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Mã Đơn hàng</th>
                <th className="p-4 font-semibold">Khách hàng</th>
                <th className="p-4 font-semibold">Ngày đặt</th>
                <th className="p-4 font-semibold">Tổng tiền</th>
                <th className="p-4 font-semibold">Trạng thái</th>
                <th className="p-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recent_orders.length === 0 ? (
                <tr><td colSpan="6" className="p-8 text-center text-gray-500">Chưa có đơn hàng nào.</td></tr>
              ) : (
                recent_orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4  text-black-900 text-sm">#{order.id}</td>
                    <td className="p-4 text-sm text-black-700">{order.customer}</td>
                    <td className="p-4 text-sm text-black-500">{order.date}</td>
                    <td className="p-4 text-sm  text-black">{formatCurrency(order.total)}</td>
                    <td className="p-4">{getStatusBadge(order.status)}</td>
                    <td className="p-4 text-right">
                       <Link to="/admin/orders" className="text-sm font-medium text-black-600 hover:underline">Chi tiết</Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}