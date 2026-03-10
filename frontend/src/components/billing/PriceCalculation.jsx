import { Calculator } from 'lucide-react';

export default function PriceCalculation() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <Calculator size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Price Calculation</h2>
          <p className="text-sm text-gray-500">Real-time price calculation and breakdown</p>
        </div>
      </div>
      <div className="text-center py-12">
        <Calculator size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Price calculation module coming soon...</p>
      </div>
    </div>
  );
}
