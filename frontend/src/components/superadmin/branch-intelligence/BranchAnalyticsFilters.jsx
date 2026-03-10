export const ORDER_STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Preparing', value: 'preparing' },
  { label: 'Ready', value: 'ready' },
  { label: 'Picked Up', value: 'picked_up' },
  { label: 'Out for Delivery', value: 'out_for_delivery' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Refunded', value: 'refunded' },
];

export const PAYMENT_METHOD_OPTIONS = [
  { label: 'All Methods', value: '' },
  { label: 'COD', value: 'cod' },
  { label: 'PayPal', value: 'paypal' },
  { label: 'Wallet', value: 'wallet' },
];

export const DELIVERY_TYPE_OPTIONS = [
  { label: 'All Types', value: '' },
  { label: 'Instant', value: 'instant' },
  { label: 'Scheduled', value: 'scheduled' },
];

export const CUSTOMER_TYPE_OPTIONS = [
  { label: 'All Customers', value: '' },
  { label: 'New Customers', value: 'new' },
  { label: 'Returning Customers', value: 'returning' },
];

export default function BranchAnalyticsFilters({
  branches = [],
  categories = [],
  filters,
  loading = false,
  onChange,
  onApply,
  onReset,
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-card">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Select Branch</label>
          <select
            value={filters.branchId}
            onChange={(event) => onChange('branchId', event.target.value)}
            className="input-field text-sm"
          >
            {branches.map((branch) => (
              <option key={branch._id} value={branch._id}>
                {branch.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Date Start</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) => onChange('startDate', event.target.value)}
            className="input-field text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Date End</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) => onChange('endDate', event.target.value)}
            className="input-field text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Order Status</label>
          <select
            value={filters.orderStatus}
            onChange={(event) => onChange('orderStatus', event.target.value)}
            className="input-field text-sm"
          >
            {ORDER_STATUS_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Cake Category</label>
          <select
            value={filters.cakeCategory}
            onChange={(event) => onChange('cakeCategory', event.target.value)}
            className="input-field text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Payment Method</label>
          <select
            value={filters.paymentMethod}
            onChange={(event) => onChange('paymentMethod', event.target.value)}
            className="input-field text-sm"
          >
            {PAYMENT_METHOD_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Delivery Type</label>
          <select
            value={filters.deliveryType}
            onChange={(event) => onChange('deliveryType', event.target.value)}
            className="input-field text-sm"
          >
            {DELIVERY_TYPE_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Customer Type</label>
          <select
            value={filters.customerType}
            onChange={(event) => onChange('customerType', event.target.value)}
            className="input-field text-sm"
          >
            {CUSTOMER_TYPE_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <button
          type="button"
          onClick={onApply}
          disabled={loading}
          className="btn-primary text-sm disabled:opacity-70"
        >
          {loading ? 'Applying...' : 'Apply Filters'}
        </button>
        <button type="button" onClick={onReset} className="btn-secondary text-sm">
          Reset
        </button>
      </div>
    </div>
  );
}

