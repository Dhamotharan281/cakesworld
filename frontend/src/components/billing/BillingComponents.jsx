import { Receipt, CreditCard, FileText, Clock, Link, RotateCcw, Calendar, RefreshCw } from 'lucide-react';

export function TaxBilling() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <Receipt size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Tax / GST Billing</h2>
          <p className="text-sm text-gray-500">Manage GST and tax calculations</p>
        </div>
      </div>
      <div className="text-center py-12">
        <Receipt size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Tax billing module coming soon...</p>
      </div>
    </div>
  );
}

export function PaymentCollection() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <CreditCard size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Payment Collection</h2>
          <p className="text-sm text-gray-500">Process payments and manage transactions</p>
        </div>
      </div>
      <div className="text-center py-12">
        <CreditCard size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Payment collection module coming soon...</p>
      </div>
    </div>
  );
}

export function InvoiceOutput() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <FileText size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Invoice Output</h2>
          <p className="text-sm text-gray-500">Generate and manage invoices</p>
        </div>
      </div>
      <div className="text-center py-12">
        <FileText size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Invoice output module coming soon...</p>
      </div>
    </div>
  );
}

export function BillingStatusTracking() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <Clock size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Billing Status Tracking</h2>
          <p className="text-sm text-gray-500">Track bill status and progress</p>
        </div>
      </div>
      <div className="text-center py-12">
        <Clock size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Status tracking module coming soon...</p>
      </div>
    </div>
  );
}

export function OrderBillingLink() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <Link size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Order-Billing Link</h2>
          <p className="text-sm text-gray-500">Connect orders with billing system</p>
        </div>
      </div>
      <div className="text-center py-12">
        <Link size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Order-billing link module coming soon...</p>
      </div>
    </div>
  );
}

export function InventoryAutoUpdate() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <RotateCcw size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Inventory Auto Update</h2>
          <p className="text-sm text-gray-500">Automatic inventory updates from billing</p>
        </div>
      </div>
      <div className="text-center py-12">
        <RotateCcw size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Inventory auto update module coming soon...</p>
      </div>
    </div>
  );
}

export function AdvanceBookingBilling() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <Calendar size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Advance Booking Billing</h2>
          <p className="text-sm text-gray-500">Handle advance bookings and pre-orders</p>
        </div>
      </div>
      <div className="text-center py-12">
        <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Advance booking billing module coming soon...</p>
      </div>
    </div>
  );
}

export function RefundManagement() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <RefreshCw size={24} className="text-rose-500" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Return / Cancel / Refund</h2>
          <p className="text-sm text-gray-500">Process returns, cancellations and refunds</p>
        </div>
      </div>
      <div className="text-center py-12">
        <RefreshCw size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Refund management module coming soon...</p>
      </div>
    </div>
  );
}

// Default exports for individual components
export default TaxBilling;
