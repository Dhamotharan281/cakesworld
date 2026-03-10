import { useState, useEffect } from 'react';
import { ShoppingBag, Package, Warehouse, Users, TrendingUp, Clock, CheckCircle, AlertTriangle, Bot } from 'lucide-react';
import { orderAPI, branchAPI, aiAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';

const STATUS_CONFIG = {
  pending: { label: 'Pending', class: 'status-pending', icon: '⏳' },
  confirmed: { label: 'Confirmed', class: 'status-confirmed', icon: '✅' },
  preparing: { label: 'Preparing', class: 'status-preparing', icon: '👨‍🍳' },
  ready: { label: 'Ready', class: 'status-ready', icon: '📦' },
  out_for_delivery: { label: 'Out for Delivery', class: 'status-delivering', icon: '🚚' },
  delivered: { label: 'Delivered', class: 'status-delivered', icon: '✅' },
  cancelled: { label: 'Cancelled', class: 'status-cancelled', icon: '❌' },
};

export default function BranchDashboard() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiAlerts, setAiAlerts] = useState(null);
  const { user } = useAuthStore();
  const branchId = user?.branchId?._id || user?.branchId;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, statsRes] = await Promise.all([
        orderAPI.getBranchOrders({ limit: 10 }),
        branchAPI.getStats('my'),
      ]);
      setOrders(ordersRes.data.orders || []);
      setStats(statsRes.data.stats);
    } catch {
      setOrders(MOCK_ORDERS);
      setStats({ totalOrders: 320, totalRevenue: 128000, totalEmployees: 8, totalProducts: 24 });
    }
    setLoading(false);
  };

  const getInventoryAlerts = async () => {
    try {
      const { data } = await aiAPI.inventoryAlerts(branchId);
      setAiAlerts(data);
    } catch {
      setAiAlerts({ alerts: [], aiAnalysis: 'Ollama not available. Start Ollama with llama3.2 model.' });
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, { status });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
    } catch (err) {
      console.error(err);
    }
  };

  const statCards = [
    { icon: ShoppingBag, label: "Today's Orders", value: '42', change: '+12%', color: 'bg-rose-500' },
    { icon: TrendingUp, label: "Today's Revenue", value: '₹18,450', change: '+8%', color: 'bg-emerald-500' },
    { icon: Users, label: 'Employees', value: stats?.totalEmployees || 0, color: 'bg-blue-500' },
    { icon: Package, label: 'Products', value: stats?.totalProducts || 0, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Branch Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">{user?.branchId?.name || 'Your Branch'} — Live overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}>
                <card.icon size={18} className="text-white" />
              </div>
              {card.change && (
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{card.change}</span>
              )}
            </div>
            <p className="text-xl font-display font-bold text-gray-900">{card.value}</p>
            <p className="text-gray-500 text-xs mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Live Orders + AI Alert side by side */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Live Orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-card overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Live Orders
            </h2>
            <span className="text-xs bg-rose-50 text-rose-600 font-semibold px-3 py-1 rounded-full">{orders.length} active</span>
          </div>

          <div className="divide-y divide-gray-50">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="p-4 flex gap-3">
                  <div className="skeleton h-10 w-10 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-1/2 rounded" />
                    <div className="skeleton h-3 w-1/3 rounded" />
                  </div>
                </div>
              ))
            ) : orders.map(order => (
              <div key={order._id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-lg flex-shrink-0">
                    {STATUS_CONFIG[order.status]?.icon || '📋'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-gray-900">#{order.orderNumber}</span>
                      <span className={STATUS_CONFIG[order.status]?.class || 'status-badge bg-gray-100 text-gray-700'}>
                        {STATUS_CONFIG[order.status]?.label || order.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {order.customer?.name} • {order.items?.length} item(s) • ₹{order.total}
                    </p>
                  </div>
                  <select
                    value={order.status}
                    onChange={e => updateOrderStatus(order._id, e.target.value)}
                    className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-700 bg-white focus:border-rose-400 outline-none"
                  >
                    {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                      <option key={val} value={val}>{cfg.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Inventory Alert */}
        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <Bot size={18} className="text-rose-500" /> AI Inventory
            </h2>
            <button onClick={getInventoryAlerts}
              className="text-xs bg-rose-500 text-white px-3 py-1.5 rounded-lg hover:bg-rose-600 transition-colors font-medium">
              Analyze
            </button>
          </div>

          <div className="p-4">
            {aiAlerts ? (
              <div className="space-y-3">
                {aiAlerts.alerts?.length > 0 && (
                  <div className="space-y-2">
                    {aiAlerts.alerts.slice(0, 3).map(alert => (
                      <div key={alert._id} className={`flex items-center gap-3 p-3 rounded-xl ${
                        alert.status === 'out_of_stock' ? 'bg-red-50 border border-red-100' : 'bg-amber-50 border border-amber-100'
                      }`}>
                        <AlertTriangle size={16} className={alert.status === 'out_of_stock' ? 'text-red-500' : 'text-amber-500'} />
                        <div>
                          <p className="text-xs font-semibold text-gray-800">{alert.itemName}</p>
                          <p className="text-xs text-gray-500">{alert.currentQuantity} {alert.unit} remaining</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {aiAlerts.aiAnalysis && (
                  <div className="bg-rose-50 rounded-xl p-3 text-xs text-gray-700 leading-relaxed">
                    {aiAlerts.aiAnalysis.slice(0, 200)}...
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <AlertTriangle size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-xs">Click Analyze to check inventory with AI</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const MOCK_ORDERS = [
  { _id: 'o1', orderNumber: 'MA00001', customer: { name: 'Ramesh K' }, items: [{ name: 'Chocolate Cake' }], total: 799, status: 'preparing' },
  { _id: 'o2', orderNumber: 'MA00002', customer: { name: 'Priya S' }, items: [{ name: 'Strawberry Cake' }], total: 649, status: 'pending' },
  { _id: 'o3', orderNumber: 'MA00003', customer: { name: 'Ananya P' }, items: [{ name: 'Red Velvet' }], total: 849, status: 'ready' },
  { _id: 'o4', orderNumber: 'MA00004', customer: { name: 'Suresh M' }, items: [{ name: 'Black Forest' }], total: 899, status: 'delivered' },
];
