import {
  DollarSign, FileText, CheckCircle, Package, CreditCard, Eye, Plus
} from 'lucide-react';
import { useEffect } from 'react';
import useBillingStore from '../../store/billingStore';

const StatCard = ({ icon: Icon, title, value, subtitle, color = 'blue' }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className={`text-2xl font-bold text-${color}-600 mt-1`}>{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-3 bg-${color}-100 rounded-lg`}>
        <Icon size={24} className={`text-${color}-600`} />
      </div>
    </div>
  </div>
);

const QuickActionCard = ({ icon: Icon, title, description, color = 'rose' }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all">
    <div className="flex items-center gap-4">
      <div className={`p-3 bg-${color}-100 rounded-lg`}>
        <Icon size={20} className={`text-${color}-600`} />
      </div>
      <div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
    </div>
  </div>
);

const RecentBillRow = ({ bill }) => (
  <tr className="hover:bg-gray-50">
    <td className="px-4 py-3 text-sm font-medium text-gray-900">{bill.billNumber}</td>
    <td className="px-4 py-3 text-sm text-gray-600">
      {new Date(bill.date).toLocaleDateString()}
    </td>
    <td className="px-4 py-3 text-sm font-semibold text-gray-900">₹{bill.total.toLocaleString()}</td>
    <td className="px-4 py-3">
      <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
        {bill.paymentStatus}
      </span>
    </td>
    <td className="px-4 py-3">
      <div className="flex items-center gap-2">
        {bill.paymentMethod === 'cash' ? (
          <DollarSign size={16} className="text-green-600" />
        ) : (
          <CreditCard size={16} className="text-blue-600" />
        )}
        <span className="capitalize text-sm">{bill.paymentMethod}</span>
      </div>
    </td>
    <td className="px-4 py-3 text-sm text-gray-500">
      {new Date(bill.date).toLocaleTimeString()}
    </td>
  </tr>
);

export default function BillingDashboard() {
  const { billingHistory, products, initializeBilling } = useBillingStore();

  useEffect(() => {
    initializeBilling();
  }, []);

  // Calculate dashboard stats from real data
  const totalBillsToday = billingHistory.filter(bill => {
    const today = new Date().toDateString();
    return new Date(bill.date).toDateString() === today;
  }).length;

  const totalSalesAmount = billingHistory.reduce((sum, bill) => sum + bill.total, 0);
  const paidBills = billingHistory.filter(bill => bill.paymentStatus === 'paid').length;

  // Get top products from billing history
  const productSales = {};
  billingHistory.forEach(bill => {
    bill.items.forEach(item => {
      if (productSales[item.id]) {
        productSales[item.id].quantity += item.quantity;
        productSales[item.id].revenue += item.price * item.quantity;
      } else {
        productSales[item.id] = {
          name: item.name,
          quantity: item.quantity,
          revenue: item.price * item.quantity
        };
      }
    });
  });

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={FileText}
          title="Total Bills Today"
          value={totalBillsToday}
          subtitle="↑ 12% from yesterday"
          color="blue"
        />
        <StatCard
          icon={DollarSign}
          title="Total Sales Amount"
          value={`₹${totalSalesAmount.toLocaleString()}`}
          subtitle="↑ 8% from yesterday"
          color="green"
        />
        <StatCard
          icon={CheckCircle}
          title="Paid Bills"
          value={paidBills}
          subtitle={`${billingHistory.length - paidBills} pending`}
          color="emerald"
        />
        <StatCard
          icon={Package}
          title="Products"
          value={products.length}
          subtitle={`${products.filter(p => p.stock <= 5).length} low stock`}
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickActionCard
            icon={Plus}
            title="Add Products"
            description="Manage product catalog"
            color="rose"
          />
          <QuickActionCard
            icon={CreditCard}
            title="Start Billing"
            description="Process new orders"
            color="blue"
          />
          <QuickActionCard
            icon={Eye}
            title="View History"
            description="Check past transactions"
            color="green"
          />
          <QuickActionCard
            icon={FileText}
            title="Reports"
            description="Generate sales reports"
            color="purple"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bills */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Recent Bills</h2>
          </div>
          {billingHistory.length === 0 ? (
            <div className="p-12 text-center">
              <FileText size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No bills found. Start billing to see transactions here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bill ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {billingHistory.slice(0, 5).map(bill => (
                    <RecentBillRow key={bill.billNumber} bill={bill} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Top Selling Products */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Top Selling Products</h2>
          </div>
          <div className="p-6 space-y-4">
            {topProducts.length === 0 ? (
              <div className="text-center py-8">
                <Package size={32} className="mx-auto text-gray-300 mb-2" />
                <p className="text-gray-500 text-sm">No sales data available</p>
              </div>
            ) : (
              topProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.quantity} sold</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₹{product.revenue.toLocaleString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Payment Methods Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h2>
          <div className="space-y-3">
            {[
              { 
                method: 'Cash', 
                amount: billingHistory.filter(b => b.paymentMethod === 'cash').reduce((sum, b) => sum + b.total, 0),
                count: billingHistory.filter(b => b.paymentMethod === 'cash').length,
                color: 'green' 
              },
              { 
                method: 'Online', 
                amount: billingHistory.filter(b => b.paymentMethod === 'online').reduce((sum, b) => sum + b.total, 0),
                count: billingHistory.filter(b => b.paymentMethod === 'online').length,
                color: 'blue' 
              }
            ].map((payment, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 bg-${payment.color}-500 rounded-full`}></div>
                  <span className="font-medium text-gray-900">{payment.method}</span>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">₹{payment.amount.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">{payment.count} transactions</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Status</h2>
          <div className="space-y-3">
            {[
              { label: 'Total Products', value: products.length, color: 'blue' },
              { label: 'In Stock', value: products.filter(p => p.stock > 5).length, color: 'green' },
              { label: 'Low Stock', value: products.filter(p => p.stock <= 5 && p.stock > 0).length, color: 'yellow' },
              { label: 'Out of Stock', value: products.filter(p => p.stock === 0).length, color: 'red' }
            ].map((stat, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 bg-${stat.color}-500 rounded-full`}></div>
                  <span className="font-medium text-gray-900">{stat.label}</span>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}