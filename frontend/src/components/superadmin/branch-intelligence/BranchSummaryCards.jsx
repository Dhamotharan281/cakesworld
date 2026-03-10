import { ArrowRight, Users, ShoppingBag, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';

const formatCurrency = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(value || 0);

const formatCount = (value) => new Intl.NumberFormat('en-IN').format(value || 0);

export default function BranchSummaryCards({ cards = [], loading = false, onSelectBranch }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="bg-white rounded-2xl p-5 shadow-card">
            <div className="skeleton h-5 w-1/3 rounded mb-4" />
            <div className="space-y-2">
              <div className="skeleton h-4 rounded" />
              <div className="skeleton h-4 rounded" />
              <div className="skeleton h-4 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!cards.length) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-card text-sm text-gray-500">
        No branch data available for selected filters.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div key={card.branchId} className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all border border-gray-100">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">{card.branchName}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{card.location || 'Location unavailable'}</p>
              <p className="text-xs text-gray-400 mt-1">
                Manager: {card.manager?.name || 'Not assigned'}
              </p>
            </div>
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
              card.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
            }`}>
              {card.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-xs text-gray-500">Revenue</p>
              <p className="font-bold text-gray-900 text-sm mt-1">{formatCurrency(card.totalRevenue)}</p>
            </div>
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-xs text-gray-500">Orders</p>
              <p className="font-bold text-gray-900 text-sm mt-1">{formatCount(card.totalOrders)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-gray-600 mb-4">
            <div className="flex items-center gap-1.5">
              <Users size={13} className="text-blue-500" /> {formatCount(card.totalCustomers)} customers
            </div>
            <div className="flex items-center gap-1.5">
              <ShoppingBag size={13} className="text-violet-500" /> {formatCount(card.activeStaffCount)} staff
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-green-500" /> {formatCount(card.completedOrders)} completed
            </div>
            <div className="flex items-center gap-1.5">
              <AlertCircle size={13} className="text-amber-500" /> {formatCount(card.pendingOrders)} pending
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectBranch?.(card.branchId)}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-sm font-medium transition-colors"
          >
            <TrendingUp size={14} /> Open Branch Analytics <ArrowRight size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

