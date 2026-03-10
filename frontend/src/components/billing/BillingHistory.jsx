import { useState, useEffect } from 'react';
import { Eye, Printer, Calendar, CreditCard, Banknote } from 'lucide-react';
import useBillingStore from '../../store/billingStore';

export default function BillingHistory() {
  const { billingHistory, initializeBilling } = useBillingStore();
  const [selectedBill, setSelectedBill] = useState(null);
  const [showInvoice, setShowInvoice] = useState(false);

  useEffect(() => {
    initializeBilling();
  }, []);

  const viewBill = (bill) => {
    setSelectedBill(bill);
    setShowInvoice(true);
  };

  const BillRow = ({ bill }) => (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-3 font-medium text-gray-900">{bill.billNumber}</td>
      <td className="px-4 py-3 text-gray-600">
        {new Date(bill.date).toLocaleDateString()}
        <br />
        <span className="text-xs text-gray-400">
          {new Date(bill.date).toLocaleTimeString()}
        </span>
      </td>
      <td className="px-4 py-3 font-semibold text-gray-900">₹{bill.total.toLocaleString()}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {bill.paymentMethod === 'cash' ? (
            <Banknote size={16} className="text-green-600" />
          ) : (
            <CreditCard size={16} className="text-blue-600" />
          )}
          <span className="capitalize">{bill.paymentMethod}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
          {bill.paymentStatus}
        </span>
      </td>
      <td className="px-4 py-3 text-center">{bill.items.length}</td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <button
            onClick={() => viewBill(bill)}
            className="p-1 rounded bg-blue-100 hover:bg-blue-200 text-blue-600"
            title="View Bill"
          >
            <Eye size={14} />
          </button>
          <button
            onClick={() => window.print()}
            className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-600"
            title="Print Invoice"
          >
            <Printer size={14} />
          </button>
        </div>
      </td>
    </tr>
  );

  const InvoiceModal = ({ bill, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">MA Cake Platform</h2>
          <p className="text-gray-600">Chennai Main</p>
          <p className="text-sm text-gray-500">123 Baker Street, Chennai - 600001</p>
          <p className="text-sm text-gray-500">GST: 33AAAAA0000A1Z5</p>
        </div>

        <div className="border-t border-b border-gray-200 py-4 mb-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p><strong>Bill No:</strong> {bill.billNumber}</p>
              <p><strong>Date:</strong> {new Date(bill.date).toLocaleDateString()}</p>
            </div>
            <div>
              <p><strong>Time:</strong> {new Date(bill.date).toLocaleTimeString()}</p>
              <p><strong>Payment:</strong> {bill.paymentMethod.toUpperCase()}</p>
            </div>
          </div>
        </div>

        <table className="w-full mb-4">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-2 px-3">Item</th>
              <th className="text-center py-2 px-3">Qty</th>
              <th className="text-center py-2 px-3">Price</th>
              <th className="text-center py-2 px-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map(item => (
              <tr key={item.id} className="border-b">
                <td className="py-2 px-3">{item.name}</td>
                <td className="text-center py-2 px-3">{item.quantity}</td>
                <td className="text-center py-2 px-3">₹{item.price}</td>
                <td className="text-center py-2 px-3">₹{(item.price * item.quantity).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₹{bill.subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>GST (5%):</span>
            <span>₹{bill.tax.toLocaleString()}</span>
          </div>
          <div className="flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span>₹{bill.total.toLocaleString()}</span>
          </div>
        </div>

        {bill.transactionId && (
          <div className="mt-4 p-3 bg-green-50 rounded">
            <p className="text-sm text-green-800">
              <strong>Transaction ID:</strong> {bill.transactionId}
            </p>
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            <Printer size={16} />
            Print Again
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Billing History</h2>
          <p className="text-gray-500">View all completed transactions</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Calendar size={16} />
          <span>Total Bills: {billingHistory.length}</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Bills</p>
              <p className="text-2xl font-bold text-gray-900">{billingHistory.length}</p>
            </div>
            <Calendar className="text-blue-500" size={24} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-green-600">
                ₹{billingHistory.reduce((sum, bill) => sum + bill.total, 0).toLocaleString()}
              </p>
            </div>
            <CreditCard className="text-green-500" size={24} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Cash Payments</p>
              <p className="text-2xl font-bold text-yellow-600">
                {billingHistory.filter(bill => bill.paymentMethod === 'cash').length}
              </p>
            </div>
            <Banknote className="text-yellow-500" size={24} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Online Payments</p>
              <p className="text-2xl font-bold text-purple-600">
                {billingHistory.filter(bill => bill.paymentMethod === 'online').length}
              </p>
            </div>
            <CreditCard className="text-purple-500" size={24} />
          </div>
        </div>
      </div>

      {/* Billing History Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
        </div>
        
        {billingHistory.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No billing history found. Complete some transactions to see them here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bill Number</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date & Time</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment Method</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Items</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {billingHistory.map(bill => (
                  <BillRow key={bill.billNumber} bill={bill} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoice Modal */}
      {showInvoice && selectedBill && (
        <InvoiceModal 
          bill={selectedBill} 
          onClose={() => setShowInvoice(false)} 
        />
      )}
    </div>
  );
}