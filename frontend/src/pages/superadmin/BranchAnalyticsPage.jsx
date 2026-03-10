import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { branchAPI, branchIntelligenceAPI, categoryAPI } from '../../services/api';
import BranchAnalyticsFilters from '../../components/superadmin/branch-intelligence/BranchAnalyticsFilters';
import BranchAnalyticsSummaryCards from '../../components/superadmin/branch-intelligence/BranchAnalyticsSummaryCards';
import BranchAnalyticsCharts from '../../components/superadmin/branch-intelligence/BranchAnalyticsCharts';
import BranchAIInsightsPanel from '../../components/superadmin/branch-intelligence/BranchAIInsightsPanel';
import BranchExportActions from '../../components/superadmin/branch-intelligence/BranchExportActions';

const today = new Date();
const lastThirtyDays = new Date();
lastThirtyDays.setDate(today.getDate() - 29);
const toInputDate = (date) => date.toISOString().slice(0, 10);

const buildQueryParams = (filters) => ({
  startDate: filters.startDate,
  endDate: filters.endDate,
  orderStatus: filters.orderStatus || undefined,
  cakeCategory: filters.cakeCategory || undefined,
  paymentMethod: filters.paymentMethod || undefined,
  deliveryType: filters.deliveryType || undefined,
  customerType: filters.customerType || undefined,
});

export default function BranchAnalyticsPage() {
  const navigate = useNavigate();
  const { branchId } = useParams();
  const [searchParams] = useSearchParams();

  const [branches, setBranches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    branchId: branchId || '',
    startDate: searchParams.get('startDate') || toInputDate(lastThirtyDays),
    endDate: searchParams.get('endDate') || toInputDate(today),
    orderStatus: '',
    cakeCategory: '',
    paymentMethod: '',
    deliveryType: '',
    customerType: '',
  });

  useEffect(() => {
    if (branchId) {
      setFilters((prev) => ({ ...prev, branchId }));
    }
  }, [branchId]);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [branchesRes, categoriesRes] = await Promise.all([
          branchAPI.getAll(),
          categoryAPI.getAll(),
        ]);
        const loadedBranches = branchesRes.data.branches || [];
        setBranches(loadedBranches);
        setCategories(categoriesRes.data.categories || []);

        if (!filters.branchId && loadedBranches.length) {
          setFilters((prev) => ({ ...prev, branchId: loadedBranches[0]._id }));
        }
      } catch {
        setBranches([]);
        setCategories([]);
      }
    };

    loadMeta();
  }, []);

  const loadAnalytics = async (targetBranchId = filters.branchId, sourceFilters = filters) => {
    if (!targetBranchId) return;
    setLoading(true);
    try {
      const { data } = await branchIntelligenceAPI.getBranchAnalytics(targetBranchId, buildQueryParams(sourceFilters));
      setAnalytics({ summary: data.summary, charts: data.charts });
    } catch {
      setAnalytics(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!filters.branchId) return;
    loadAnalytics(filters.branchId, filters);
  }, [filters.branchId]);

  const activeBranch = useMemo(
    () => branches.find((branch) => branch._id === filters.branchId),
    [branches, filters.branchId],
  );

  const handleFilterChange = (key, value) => {
    if (key === 'branchId') {
      setFilters((prev) => ({ ...prev, branchId: value }));
      if (value) {
        navigate(`/super-admin/branch-intelligence/${value}`);
      }
      return;
    }
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    loadAnalytics(filters.branchId, filters);
  };

  const handleResetFilters = () => {
    const reset = {
      ...filters,
      startDate: toInputDate(lastThirtyDays),
      endDate: toInputDate(today),
      orderStatus: '',
      cakeCategory: '',
      paymentMethod: '',
      deliveryType: '',
      customerType: '',
    };
    setFilters(reset);
    loadAnalytics(reset.branchId, reset);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <button
            type="button"
            onClick={() => navigate('/super-admin/branch-intelligence')}
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            <ArrowLeft size={14} /> Back to Branch Intelligence Dashboard
          </button>
          <h1 className="font-display text-2xl font-bold text-gray-900">Branch Analytics Page</h1>
          <p className="text-sm text-gray-500 mt-1">
            {activeBranch ? `${activeBranch.name} (${activeBranch.location})` : 'Selected branch analytics'}
          </p>
        </div>
      </div>

      <BranchAnalyticsFilters
        branches={branches}
        categories={categories}
        filters={filters}
        loading={loading}
        onChange={handleFilterChange}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />

      {loading ? (
        <div className="bg-white rounded-2xl p-6 shadow-card text-sm text-gray-500">Loading branch analytics...</div>
      ) : analytics ? (
        <>
          <BranchAnalyticsSummaryCards summary={analytics.summary} />
          <BranchAnalyticsCharts charts={analytics.charts} />
          <BranchAIInsightsPanel branchId={filters.branchId} filters={filters} />
          <BranchExportActions branchId={filters.branchId} filters={filters} />
        </>
      ) : (
        <div className="bg-white rounded-2xl p-6 shadow-card text-sm text-red-500">
          Unable to load branch analytics for selected filters.
        </div>
      )}
    </div>
  );
}
