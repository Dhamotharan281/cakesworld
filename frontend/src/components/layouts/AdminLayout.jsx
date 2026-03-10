import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, GitBranch, Package, ShoppingBag, Users, Warehouse,
  Truck, BarChart3, ChefHat, Menu, X, LogOut, Bell, Settings, Bot, Receipt
} from 'lucide-react';
import useAuthStore from '../../store/authStore';

const menuConfig = {
  super_admin: [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/super-admin/dashboard' },
    { icon: Bot, label: 'Branch Intelligence', to: '/super-admin/branch-intelligence' },
    { icon: GitBranch, label: 'Branches', to: '/super-admin/branches' },
    { icon: Receipt, label: 'Billing', to: '/super-admin/billing' },
    { icon: ShoppingBag, label: 'All Orders', to: '/super-admin/orders' },
    { icon: BarChart3, label: 'Analytics', to: '/super-admin/analytics' },
  ],
  branch_admin: [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/branch-admin/dashboard' },
    { icon: Receipt, label: 'Billing', to: '/branch-admin/billing' },
    { icon: ShoppingBag, label: 'Orders', to: '/branch-admin/orders' },
    { icon: Package, label: 'Products', to: '/branch-admin/products' },
    { icon: Warehouse, label: 'Inventory', to: '/branch-admin/inventory' },
    { icon: Users, label: 'Employees', to: '/branch-admin/employees' },
  ],
  employee: [
    { icon: LayoutDashboard, label: 'My Tasks', to: '/employee/dashboard' },
  ],
  delivery: [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/delivery/dashboard' },
    { icon: Truck, label: 'My Deliveries', to: '/delivery/dashboard' },
  ],
};

const roleTitles = {
  super_admin: 'Super Admin',
  branch_admin: 'Branch Admin',
  employee: 'Employee',
  delivery: 'Delivery Partner',
};

const roleColors = {
  super_admin: 'from-rose-600 to-rose-800',
  branch_admin: 'from-purple-600 to-purple-800',
  employee: 'from-blue-600 to-blue-800',
  delivery: 'from-orange-500 to-orange-700',
};

export default function AdminLayout({ role }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = menuConfig[role] || [];
  const title = roleTitles[role] || 'Admin';
  const colorClass = roleColors[role] || 'from-rose-600 to-rose-800';

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white border-r border-gray-100 flex flex-col transition-all duration-300 shadow-sm z-20`}>
        {/* Logo */}
        <div className={`p-4 bg-gradient-to-br ${colorClass} flex items-center gap-3`}>
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <ChefHat size={20} className="text-white" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="text-white font-display font-bold text-base leading-tight">MA Cake</p>
              <p className="text-white/70 text-xs">{title}</p>
            </div>
          )}
        </div>

        {/* Nav Items */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menuItems.map(item => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'text-gray-600 hover:bg-rose-50 hover:text-rose-600'
                }`}
                title={!sidebarOpen ? item.label : ''}
              >
                <item.icon size={18} className="flex-shrink-0" />
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="p-3 border-t border-gray-100">
          <Link to="/" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-all mb-1`}>
            <Package size={18} className="flex-shrink-0" />
            {sidebarOpen && <span>Visit Store</span>}
          </Link>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut size={18} className="flex-shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-100 px-6 h-14 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div>
              <h1 className="font-display font-semibold text-gray-900 text-lg leading-tight">
                {menuItems.find(m => location.pathname.startsWith(m.to))?.label || title}
              </h1>
              {user?.branchId && (
                <p className="text-xs text-gray-400">{user.branchId.name}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 bg-gradient-to-br ${colorClass} rounded-full flex items-center justify-center text-white text-sm font-bold`}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-800 leading-tight">{user?.name}</p>
                <p className="text-xs text-gray-400">{user?.roleDisplay}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
