import { useEffect, useState } from 'react';
import { Bot, Sparkles } from 'lucide-react';
import { branchIntelligenceAPI } from '../../../services/api';

const buildParams = (filters) => ({
  startDate: filters.startDate,
  endDate: filters.endDate,
  orderStatus: filters.orderStatus || undefined,
  cakeCategory: filters.cakeCategory || undefined,
  paymentMethod: filters.paymentMethod || undefined,
  deliveryType: filters.deliveryType || undefined,
  customerType: filters.customerType || undefined,
});

export default function BranchAIInsightsPanel({ branchId, filters }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadInsights = async () => {
    if (!branchId) return;
    setLoading(true);
    try {
      const { data } = await branchIntelligenceAPI.getAIInsights(branchId, buildParams(filters));
      setInsights(data.insights || null);
    } catch {
      setInsights({
        model: 'fallback',
        generatedAt: new Date().toISOString(),
        summary: 'AI insights are temporarily unavailable. Please retry after checking Ollama service.',
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    setInsights(null);
  }, [branchId]);

  return (
    <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-2xl p-5 border border-rose-100">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-rose-500 flex items-center justify-center">
            <Bot size={18} className="text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">AI Insights (Phi-3 Mini Ready)</h3>
            <p className="text-xs text-gray-500">Business summaries for selected branch analytics</p>
          </div>
        </div>
        <button type="button" onClick={loadInsights} disabled={loading || !branchId} className="btn-primary text-sm flex items-center gap-2">
          {loading ? 'Generating...' : <><Sparkles size={14} /> Generate AI Insights</>}
        </button>
      </div>

      {insights ? (
        <div className="bg-white rounded-xl p-4 border border-rose-100">
          <p className="text-xs text-gray-500 mb-2">
            Model: {insights.model || 'unknown'} | Generated: {insights.generatedAt || '-'}
          </p>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{insights.summary}</p>
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          Example: "The Chennai branch sales increased by 18% this week compared to last week. Chocolate Truffle Cake is the top-selling product."
        </p>
      )}
    </div>
  );
}
