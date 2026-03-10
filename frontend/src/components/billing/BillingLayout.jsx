import { useState } from 'react';
import {
  LayoutDashboard, Package, Plus, FileText, Menu, X
} from 'lucide-react';

// Import billing components
import BillingDashboard from './BillingDashboard';
import ProductsPage from './ProductsPage';
import BillingPOS from './BillingPOS';
import BillingHistory from './BillingHistory';

const BILLING_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, component: BillingDashboard },
  { id: 'products', label: 'Products', icon: Package, component: ProductsPage },
  { id: 'billing', label: 'Billing / POS', icon: Plus, component: BillingPOS },
  { id: 'history', label: 'Billing History', icon: FileText, component: BillingHistory }
];

export default function BillingLayout() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const ActiveComponent = BILLING_TABS.find(tab => tab.id === activeTab)?.component || BillingDashboard;

  return (
    <div className="flex h-full bg-gray-50">
      {/* Left Sidebar */}
      <div className={`${sidebarCollapsed ? 'w-16' : 'w-64'} bg-white border-r border-gray-200 flex flex-col transition-all duration-300`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          {!sidebarCollapsed && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Billing System</h2>
              <p className="text-sm text-gray-500">Cake ERP Management</p>
            </div>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
          >
            {sidebarCollapsed ? <Menu size={18} /> : <X size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {BILLING_TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-rose-50 hover:text-rose-600'
                }`}
                title={sidebarCollapsed ? tab.label : ''}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{tab.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Content Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                {BILLING_TABS.find(tab => tab.id === activeTab)?.label}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Manage your cake shop billing operations
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                Online
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <ActiveComponent />
        </div>
      </div>
    </div>
  );
}
