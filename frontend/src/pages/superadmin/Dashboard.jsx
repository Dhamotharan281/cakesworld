import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GitBranch,
  ShoppingBag,
  Users,
  TrendingUp,
  Plus,
  Eye,
  Bot,
  Clock3,
  CheckCircle2,
  XCircle,
  RotateCcw,
  DollarSign,
  UserCheck,
} from 'lucide-react';
import { branchAPI, aiAPI } from '../../services/api';
import BranchFormModal from '../../components/superadmin/BranchFormModal';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const numberFormatter = new Intl.NumberFormat('en-IN');
const formatCurrency = (value) => currencyFormatter.format(value || 0);
const formatCount = (value) => numberFormatter.format(value || 0);

const StatCard = ({ icon: Icon, label, value, change, color }) => (
  <div className="bg-white rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      {typeof change === 'number' && (
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${change > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {change > 0 ? '+' : ''}{change}%
        </span>
      )}
    </div>
    <p className="text-2xl font-display font-bold text-gray-900">{value}</p>
    <p className="text-gray-500 text-sm mt-1">{label}</p>
  </div>
);

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [aiInsight, setAiInsight] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [branchStats, setBranchStats] = useState(null);
  const [branchStatsLoading, setBranchStatsLoading] = useState(false);
  const [salesRange, setSalesRange] = useState(7);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const { data } = await branchAPI.getAll();
      const loadedBranches = data.branches || [];
      setBranches(loadedBranches);

      if (selectedBranchId && !loadedBranches.some((branch) => branch._id === selectedBranchId)) {
        setSelectedBranchId('');
        setBranchStats(null);
      }
    } catch {
      setBranches(MOCK_BRANCHES);
    }
    setLoading(false);
  };

  const getAIInsight = async () => {
    setAiLoading(true);
    try {
      const { data } = await aiAPI.analytics('all', 7);
      setAiInsight(data.aiInsights);
    } catch {
      setAiInsight('AI insights require Ollama running with llama3.2 model. Start Ollama and try again.');
    }
    setAiLoading(false);
  };

  const loadBranchStats = async (branchId) => {
    setSelectedBranchId(branchId);
    setBranchStatsLoading(true);
    try {
      const { data } = await branchAPI.getStats(branchId);
      setBranchStats(data.stats || null);
    } catch {
      setBranchStats(null);
    }
    setBranchStatsLoading(false);
  };

  const selectedBranch = branches.find((branch) => branch._id === selectedBranchId);
  const manager = branchStats?.branchManager || selectedBranch?.adminId;
  const dailySales = branchStats?.dailySales;
  const series = salesRange === 7 ? (dailySales?.last7Days || []) : (dailySales?.last30Days || []);
  const maxSeriesSale = Math.max(0, ...series.map((day) => day.sales || 0));

  const stats = [
    { icon: GitBranch, label: 'Total Branches', value: branches.length, change: 12, color: 'bg-rose-500' },
    { icon: ShoppingBag, label: 'Total Orders Today', value: '284', change: 8, color: 'bg-purple-500' },
    { icon: Users, label: 'Total Customers', value: '12,450', change: 15, color: 'bg-blue-500' },
    { icon: TrendingUp, label: 'Revenue (This Month)', value: 'INR 4.2L', change: 22, color: 'bg-emerald-500' },
  ];

  const branchMetrics = branchStats
    ? [
      { label: 'Total Orders', value: formatCount(branchStats.totalOrders), icon: ShoppingBag, color: 'bg-blue-500' },
      { label: 'Total Revenue', value: formatCurrency(branchStats.totalRevenue), icon: TrendingUp, color: 'bg-emerald-500' },
      { label: 'Total Customers', value: formatCount(branchStats.totalCustomers), icon: Users, color: 'bg-violet-500' },
      { label: 'Total Cakes Sold', value: formatCount(branchStats.totalCakesSold), icon: ShoppingBag, color: 'bg-fuchsia-500' },
      { label: 'Pending Orders', value: formatCount(branchStats.pendingOrders), icon: Clock3, color: 'bg-amber-500' },
      { label: 'Completed Orders', value: formatCount(branchStats.completedOrders), icon: CheckCircle2, color: 'bg-green-500' },
      { label: 'Cancelled Orders', value: formatCount(branchStats.cancelledOrders), icon: XCircle, color: 'bg-red-500' },
      { label: 'Refund Count', value: formatCount(branchStats.refundCount), icon: RotateCcw, color: 'bg-orange-500' },
      { label: 'Average Order Value', value: formatCurrency(branchStats.averageOrderValue), icon: DollarSign, color: 'bg-cyan-500' },
      { label: 'Active Staff Count', value: formatCount(branchStats.activeStaffCount), icon: UserCheck, color: 'bg-indigo-500' },
    ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Super Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back! Here's what's happening across all branches.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/super-admin/branch-intelligence')}
            className="btn-secondary flex items-center gap-2"
          >
            <TrendingUp size={16} /> Branch Intelligence
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} /> Add Branch
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </div>

      <div className="bg-white rounded-2xl shadow-card">
        <div className="p-6 border-b border-gray-100">
          <h2 className="font-display text-lg font-bold text-gray-900">Branch-wise Dashboard View</h2>
          <p className="text-gray-500 text-sm mt-1">
            Click any branch from the table below to view complete business performance separately.
          </p>
        </div>

        {!selectedBranchId ? (
          <div className="p-6 text-sm text-gray-500">Select a branch to see branch-level metrics and daily sales.</div>
        ) : branchStatsLoading ? (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[...Array(10)].map((_, index) => (
              <div key={index} className="h-20 skeleton rounded-xl" />
            ))}
          </div>
        ) : branchStats ? (
          <div className="p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">{branchStats.branchName || selectedBranch?.name || 'Selected Branch'}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Branch Manager/Admin: {manager?.name || 'Not assigned'}
                  {manager?.email ? ` (${manager.email})` : ''}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Status</p>
                <span className={`inline-flex mt-1 items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  selectedBranch?.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${selectedBranch?.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
                  {selectedBranch?.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {branchMetrics.map((metric) => (
                <div key={metric.label} className="rounded-xl border border-gray-100 p-4 bg-gray-50/60">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">{metric.label}</p>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${metric.color}`}>
                      <metric.icon size={15} className="text-white" />
                    </div>
                  </div>
                  <p className="text-lg font-bold text-gray-900 mt-2">{metric.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-gray-100 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h4 className="font-semibold text-gray-900">Branch Daily Sales</h4>
                <div className="flex rounded-lg overflow-hidden border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setSalesRange(7)}
                    className={`px-3 py-1.5 text-xs font-medium ${salesRange === 7 ? 'bg-rose-500 text-white' : 'bg-white text-gray-600'}`}
                  >
                    Last 7 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setSalesRange(30)}
                    className={`px-3 py-1.5 text-xs font-medium ${salesRange === 30 ? 'bg-rose-500 text-white' : 'bg-white text-gray-600'}`}
                  >
                    Last 30 Days
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
                <div className="rounded-lg border border-gray-100 p-3">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Today Sales</p>
                  <p className="text-lg font-bold text-gray-900 mt-1">{formatCurrency(dailySales?.today)}</p>
                </div>
                <div className="rounded-lg border border-gray-100 p-3">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Yesterday Sales</p>
                  <p className="text-lg font-bold text-gray-900 mt-1">{formatCurrency(dailySales?.yesterday)}</p>
                </div>
                <div className="rounded-lg border border-gray-100 p-3">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Today vs Yesterday</p>
                  <p className={`text-lg font-bold mt-1 ${(dailySales?.todayVsYesterdayPercent || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {(dailySales?.todayVsYesterdayPercent || 0) >= 0 ? '+' : ''}
                    {dailySales?.todayVsYesterdayPercent || 0}%
                  </p>
                </div>
                <div className="rounded-lg border border-gray-100 p-3">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Period Sales</p>
                  <p className="text-lg font-bold text-gray-900 mt-1">
                    {salesRange === 7 ? formatCurrency(dailySales?.totalLast7DaysSales) : formatCurrency(dailySales?.totalLast30DaysSales)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {series.map((day) => (
                  <div key={day.date} className="grid grid-cols-[88px_1fr_120px] items-center gap-3">
                    <span className="text-xs text-gray-500">{day.date}</span>
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full bg-rose-500 rounded-full"
                        style={{ width: `${maxSeriesSale ? Math.max(2, (day.sales / maxSeriesSale) * 100) : 0}%` }}
                      />
                    </div>
                    <span className="text-xs text-right text-gray-700 font-medium">{formatCurrency(day.sales)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 text-sm text-red-500">Unable to load branch performance for the selected branch.</div>
        )}
      </div>

      <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-2xl p-6 border border-rose-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-500 rounded-xl flex items-center justify-center">
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">AI Business Insights</h3>
              <p className="text-gray-500 text-xs">Powered by Ollama RAG</p>
            </div>
          </div>
          <button
            onClick={getAIInsight}
            disabled={aiLoading}
            className="btn-primary py-2 text-sm flex items-center gap-2"
          >
            {aiLoading ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Bot size={16} />}
            Get AI Insights
          </button>
        </div>
        {aiInsight ? (
          <div className="bg-white rounded-xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
            {aiInsight}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-400">
            <Bot size={40} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">Click "Get AI Insights" to analyze your business performance with Ollama AI</p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-gray-900">Branch Management</h2>
          <span className="bg-rose-50 text-rose-600 text-xs font-semibold px-3 py-1 rounded-full">{branches.length} Branches</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Branch', 'Location', 'Admin', 'Employees', 'Orders', 'Status', 'Actions'].map((heading) => (
                  <th key={heading} className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(3)].map((_, rowIndex) => (
                  <tr key={rowIndex}>
                    {[...Array(7)].map((__, cellIndex) => (
                      <td key={cellIndex} className="px-6 py-4"><div className="skeleton h-4 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : branches.map((branch) => (
                <tr key={branch._id} className={`${selectedBranchId === branch._id ? 'bg-rose-50' : ''} hover:bg-gray-50 transition-colors`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-rose-100 rounded-xl flex items-center justify-center">
                        <GitBranch size={16} className="text-rose-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{branch.name}</p>
                        <p className="text-gray-400 text-xs">{branch.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{branch.location}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{branch.adminId?.name || 'No Admin'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{branch.totalEmployees || 0}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{branch.totalOrders || 0}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      branch.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${branch.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
                      {branch.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => loadBranchStats(branch._id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                      >
                        <Eye size={16} /> Quick View
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/super-admin/branch-intelligence/${branch._id}`)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                      >
                        <TrendingUp size={14} /> Analytics
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && <BranchFormModal onClose={() => setShowModal(false)} onSuccess={fetchBranches} />}
    </div>
  );
}

const MOCK_BRANCHES = [
  { _id: 'b1', name: 'MA Cake Chennai', location: 'Anna Nagar, Chennai', email: 'chennai@macake.com', adminId: { name: 'Arjun Kumar', email: 'arjun@macake.com' }, totalEmployees: 8, totalOrders: 320, isActive: true },
  { _id: 'b2', name: 'MA Cake Bangalore', location: 'Koramangala, Bangalore', email: 'bangalore@macake.com', adminId: { name: 'Rahul Singh', email: 'rahul@macake.com' }, totalEmployees: 6, totalOrders: 210, isActive: true },
  { _id: 'b3', name: 'MA Cake Mumbai', location: 'Bandra West, Mumbai', email: 'mumbai@macake.com', adminId: { name: 'Priya Patel', email: 'priya@macake.com' }, totalEmployees: 10, totalOrders: 450, isActive: false },
];

