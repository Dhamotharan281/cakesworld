import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';

// Layouts
import CustomerLayout from './components/layouts/CustomerLayout';
import AdminLayout from './components/layouts/AdminLayout';

// Customer Pages
import HomePage from './pages/customer/HomePage';
import ProductsPage from './pages/customer/ProductsPage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrdersPage from './pages/customer/OrdersPage';
import AccountPage from './pages/customer/AccountPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Super Admin Pages
import SuperAdminDashboard from './pages/superadmin/Dashboard';
import BranchManagement from './pages/superadmin/BranchManagement';
import SuperAdminOrders from './pages/superadmin/Orders';
import SuperAdminAnalytics from './pages/superadmin/Analytics';
import BranchIntelligenceDashboard from './pages/superadmin/BranchIntelligenceDashboard';
import BranchAnalyticsPage from './pages/superadmin/BranchAnalyticsPage';
import SuperAdminBilling from './pages/superadmin/billing/BillingPage';

// Branch Admin Pages
import BranchDashboard from './pages/branchadmin/Dashboard';
import BranchProducts from './pages/branchadmin/Products';
import BranchOrders from './pages/branchadmin/Orders';
import BranchInventory from './pages/branchadmin/Inventory';
import BranchEmployees from './pages/branchadmin/Employees';
import BranchBilling from './pages/branchadmin/billing/BillingPage';

// Employee Pages
import EmployeeDashboard from './pages/employee/Dashboard';

// Delivery Pages
import DeliveryDashboard from './pages/delivery/Dashboard';

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
  const { user, token } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  const { initAuth } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, []);

  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Customer Routes */}
      <Route path="/" element={<CustomerLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={
          <ProtectedRoute roles={['customer']}>
            <CheckoutPage />
          </ProtectedRoute>
        } />
        <Route path="orders" element={
          <ProtectedRoute roles={['customer']}>
            <OrdersPage />
          </ProtectedRoute>
        } />
        <Route path="account" element={
          <ProtectedRoute roles={['customer']}>
            <AccountPage />
          </ProtectedRoute>
        } />
      </Route>

      {/* Super Admin Routes */}
      <Route path="/super-admin" element={
        <ProtectedRoute roles={['super_admin']}>
          <AdminLayout role="super_admin" />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="branch-intelligence" element={<BranchIntelligenceDashboard />} />
        <Route path="branch-intelligence/:branchId" element={<BranchAnalyticsPage />} />
        <Route path="branches" element={<BranchManagement />} />
        <Route path="billing" element={<SuperAdminBilling />} />
        <Route path="orders" element={<SuperAdminOrders />} />
        <Route path="analytics" element={<SuperAdminAnalytics />} />
      </Route>

      {/* Branch Admin Routes */}
      <Route path="/branch-admin" element={
        <ProtectedRoute roles={['branch_admin']}>
          <AdminLayout role="branch_admin" />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<BranchDashboard />} />
        <Route path="billing" element={<BranchBilling />} />
        <Route path="products" element={<BranchProducts />} />
        <Route path="orders" element={<BranchOrders />} />
        <Route path="inventory" element={<BranchInventory />} />
        <Route path="employees" element={<BranchEmployees />} />
      </Route>

      {/* Employee Routes */}
      <Route path="/employee" element={
        <ProtectedRoute roles={['baker', 'counter_staff', 'packaging_staff']}>
          <AdminLayout role="employee" />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<EmployeeDashboard />} />
      </Route>

      {/* Delivery Routes */}
      <Route path="/delivery" element={
        <ProtectedRoute roles={['delivery']}>
          <AdminLayout role="delivery" />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<DeliveryDashboard />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
