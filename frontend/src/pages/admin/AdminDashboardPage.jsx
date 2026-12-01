import { ArrowUpRight, ArrowDownRight, DollarSign, ShoppingBag, Users, Box } from 'lucide-react';

// Dữ liệu ảo cho Dashboard
const STATS = [
  { title: 'Tổng Doanh Thu', value: '125.000.000 ₫', change: '+12.5%', isUp: true, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-100' },
  { title: 'Đơn Hàng Mới', value: '345', change: '+5.2%', isUp: true, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-100' },
  { title: 'Khách Hàng', value: '1,204', change: '-1.1%', isUp: false, icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' },
  { title: 'Sản Phẩm', value: '85', change: '+2', isUp: true, icon: Box, color: 'text-orange-600', bg: 'bg-orange-100' },
];

const RECENT_ORDERS = [
  { id: '#ORD-001', customer: 'Nguyễn Văn A', date: '26/10/2026', total: '450.000 ₫', status: 'Đã giao', statusColor: 'bg-green-100 text-green-700' },
  { id: '#ORD-002', customer: 'Trần Thị B', date: '26/10/2026', total: '250.000 ₫', status: 'Đang xử lý', statusColor: 'bg-orange-100 text-orange-700' },
  { id: '#ORD-003', customer: 'Lê Văn C', date: '25/10/2026', total: '1.200.000 ₫', status: 'Đã giao', statusColor: 'bg-green-100 text-green-700' },
  { id: '#ORD-004', customer: 'Phạm Thị D', date: '25/10/2026', total: '320.000 ₫', status: 'Đã hủy', statusColor: 'bg-red-100 text-red-700' },
  { id: '#ORD-005', customer: 'Hoàng Văn E', date: '24/10/2026', total: '650.000 ₫', status: 'Đang giao', statusColor: 'bg-blue-100 text-blue-700' },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tổng quan hệ thống</h1>
          <p className="text-sm text-gray-500 mt-1">Theo dõi hoạt động kinh doanh của cửa hàng.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {STATS.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">{stat.title}</p>
              <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
              <div className="flex items-center gap-1 mt-2 text-xs font-medium">
                <span className={stat.isUp ? 'text-green-600 flex items-center' : 'text-red-600 flex items-center'}>
                  {stat.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {stat.change}
                </span>
                <span className="text-gray-400">so với tháng trước</span>
              </div>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
          </div>
        ))}
      </div>

      {/* Bảng Đơn Hàng Gần Đây */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mt-8">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900">Đơn hàng gần đây</h2>
          <button className="text-sm text-red-600 font-semibold hover:underline">Xem tất cả</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-medium">Mã ĐH</th>
                <th className="p-4 font-medium">Khách hàng</th>
                <th className="p-4 font-medium">Ngày đặt</th>
                <th className="p-4 font-medium">Tổng tiền</th>
                <th className="p-4 font-medium">Trạng thái</th>
                <th className="p-4 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {RECENT_ORDERS.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-bold text-gray-900 text-sm">{order.id}</td>
                  <td className="p-4 text-sm text-gray-700">{order.customer}</td>
                  <td className="p-4 text-sm text-gray-500">{order.date}</td>
                  <td className="p-4 text-sm font-bold text-gray-900">{order.total}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.statusColor}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button className="text-sm font-medium text-blue-600 hover:underline">Chi tiết</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}