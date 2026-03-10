import { ShoppingBag, TrendingUp, Users, CheckCircle2, Clock3, XCircle, Cake, UserCheck, BarChart3, Wallet } from 'lucide-react';

const formatCurrency = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(value || 0);

const formatCount = (value) => new Intl.NumberFormat('en-IN').format(value || 0);

const CARD_CONFIG = [
  { key: 'totalSales', label: 'Total Sales', icon: BarChart3, type: 'currency', color: 'bg-sky-500' },
  { key: 'totalRevenue', label: 'Total Revenue', icon: TrendingUp, type: 'currency', color: 'bg-emerald-500' },
  { key: 'totalOrders', label: 'Total Orders', icon: ShoppingBag, type: 'count', color: 'bg-violet-500' },
  { key: 'completedOrders', label: 'Completed Orders', icon: CheckCircle2, type: 'count', color: 'bg-green-500' },
  { key: 'pendingOrders', label: 'Pending Orders', icon: Clock3, type: 'count', color: 'bg-amber-500' },
  { key: 'cancelledOrders', label: 'Cancelled Orders', icon: XCircle, type: 'count', color: 'bg-red-500' },
  { key: 'totalCustomers', label: 'Total Customers', icon: Users, type: 'count', color: 'bg-blue-500' },
  { key: 'averageOrderValue', label: 'Average Order Value', icon: Wallet, type: 'currency', color: 'bg-cyan-500' },
  { key: 'totalCakesSold', label: 'Total Cakes Sold', icon: Cake, type: 'count', color: 'bg-fuchsia-500' },
  { key: 'activeStaffCount', label: 'Active Staff Count', icon: UserCheck, type: 'count', color: 'bg-indigo-500' },
];

export default function BranchAnalyticsSummaryCards({ summary }) {
  if (!summary) return null;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {CARD_CONFIG.map((card) => (
        <div key={card.key} className="bg-white rounded-2xl p-4 shadow-card border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs uppercase tracking-wide text-gray-500">{card.label}</p>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color}`}>
              <card.icon size={15} className="text-white" />
            </div>
          </div>
          <p className="text-lg font-bold text-gray-900">
            {card.type === 'currency' ? formatCurrency(summary[card.key]) : formatCount(summary[card.key])}
          </p>
        </div>
      ))}
    </div>
  );
}

