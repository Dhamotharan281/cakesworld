import { Percent } from 'lucide-react';

export default function DiscountManagement() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <Percent size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Discount Management</h2>
          <p className="text-sm text-gray-500">Apply and manage discounts and offers</p>
        </div>
      </div>
      <div className="text-center py-12">
        <Percent size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Discount management module coming soon...</p>
      </div>
    </div>
  );
}
