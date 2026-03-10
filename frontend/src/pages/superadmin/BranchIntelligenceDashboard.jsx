import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import { branchIntelligenceAPI } from '../../services/api';
import BranchSummaryCards from '../../components/superadmin/branch-intelligence/BranchSummaryCards';

const today = new Date();
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(today.getDate() - 29);

const toInputDate = (date) => date.toISOString().slice(0, 10);

export default function BranchIntelligenceDashboard() {
  const navigate = useNavigate();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(toInputDate(thirtyDaysAgo));
  const [endDate, setEndDate] = useState(toInputDate(today));

  const loadSummaryCards = async () => {
    setLoading(true);
    try {
      const { data } = await branchIntelligenceAPI.getSummaryCards({ startDate, endDate });
      setCards(data.cards || []);
    } catch {
      setCards([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadSummaryCards();
  }, []);

  const totals = useMemo(() => {
    return cards.reduce((acc, card) => ({
      totalRevenue: acc.totalRevenue + (card.totalRevenue || 0),
      totalOrders: acc.totalOrders + (card.totalOrders || 0),
      totalCustomers: acc.totalCustomers + (card.totalCustomers || 0),
      branchCount: acc.branchCount + 1,
    }), {
      totalRevenue: 0,
      totalOrders: 0,
      totalCustomers: 0,
      branchCount: 0,
    });
  }, [cards]);

  const handleOpenBranch = (branchId) => {
    navigate(`/super-admin/branch-intelligence/${branchId}?startDate=${startDate}&endDate=${endDate}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Branch Intelligence Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Branch-wise analytics entry point for super admin.</p>
        </div>
        <div className="flex items-end gap-2">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Start</label>
            <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="input-field text-sm py-2" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">End</label>
            <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="input-field text-sm py-2" />
          </div>
          <button type="button" onClick={loadSummaryCards} className="btn-primary text-sm py-2.5">
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-card border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Total Branches</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{totals.branchCount}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Combined Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totals.totalRevenue)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Combined Orders</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{new Intl.NumberFormat('en-IN').format(totals.totalOrders)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Combined Customers</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{new Intl.NumberFormat('en-IN').format(totals.totalCustomers)}</p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center">
          <BarChart3 size={18} />
        </div>
        <p className="text-sm text-gray-700">
          Select any branch card to open the dedicated Branch Analytics Page with charts, filters, AI insights, and export reports.
        </p>
      </div>

      <BranchSummaryCards cards={cards} loading={loading} onSelectBranch={handleOpenBranch} />
    </div>
  );
}

