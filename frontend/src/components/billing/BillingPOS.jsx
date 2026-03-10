import { useState, useEffect } from 'react';
import { Plus, Minus, Trash2, CreditCard, Banknote, Printer, Download, Share } from 'lucide-react';
import useBillingStore from '../../store/billingStore';
import { companyInfo } from '../../data/billingMockData';

export default function BillingPOS() {
  const {
    cartItems,
    currentBill,
    showInvoice,
    updateCartQuantity,
    removeFromCart,
    getSubtotal,
    getTax,
    getTotal,
    processPayment,
    setShowInvoice,
    initializeBilling
  } = useBillingStore();

  useEffect(() => {
    initializeBilling();
  }, []);

  const handlePayment = (method) => {
    const result = processPayment(method);
    if (!result.success) {
      alert(result.message);
    }
  };

  const BillItemRow = ({ item }) => (
    <tr className="border-b border-gray-100">
      <td className="py-3 px-4">
        <div>
          <p className="font-medium text-gray-900">{item.name}</p>
          <p className="text-sm text-gray-500">SKU: {item.sku}</p>
        </div>
      </td>
      <td className="py-3 px-4 text-center">₹{item.price}</td>
      <td className="py-3 px-4">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
            className="p-1 rounded bg-gray-100 hover:bg-gray-200"
          >
            <Minus size={14} />
          </button>
          <span className="w-12 text-center font-medium">{item.quantity}</span>
          <button
            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
            disabled={item.quantity >= item.stock}
            className="p-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
          >
            <Plus size={14} />
          </button>
        </div>
      </td>
      <td className="py-3 px-4 text-center font-semibold">₹{(item.price * item.quantity).toLocaleString()}</td>
      <td className="py-3 px-4 text-center">
        <button
          onClick={() => removeFromCart(item.id)}
          className="p-1 rounded bg-red-100 hover:bg-red-200 text-red-600"
        >
          <Trash2 size={14} />
        </button>
      </td>
    </tr>
  );

  const InvoiceModal = ({ bill, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{companyInfo.name}</h2>
          <p className="text-gray-600">{companyInfo.branch}</p>
          <p className="text-sm text-gray-500">{companyInfo.address}</p>
          <p className="text-sm text-gray-500">GST: {companyInfo.gst}</p>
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
            Print
          </button>
          <button className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
            <Download size={16} />
            Download PDF
          </button>
          <button className="flex items-center gap-2 bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600">
            <Share size={16} />
            Share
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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">Billing / POS System</h2>
        <div className="text-sm text-gray-500">
          Items in cart: {cartItems.length}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Selected Products Table */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Selected Products</h3>
          </div>
          
          {cartItems.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-500">No items in cart. Add products from the Products page.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4">Product</th>
                    <th className="text-center py-3 px-4">Price</th>
                    <th className="text-center py-3 px-4">Quantity</th>
                    <th className="text-center py-3 px-4">Total</th>
                    <th className="text-center py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map(item => (
                    <BillItemRow key={item.id} item={item} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bill Summary & Payment */}
        <div className="space-y-6">
          {/* Bill Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Bill Summary</h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Company:</span>
                <span className="font-medium">{companyInfo.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Branch:</span>
                <span className="font-medium">{companyInfo.branch}</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span className="font-medium">{new Date().toLocaleDateString()}</span>
              </div>
              
              <hr className="my-3" />
              
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{getSubtotal().toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%):</span>
                <span>₹{getTax().toLocaleString()}</span>
              </div>
              
              <hr className="my-3" />
              
              <div className="flex justify-between text-lg font-bold">
                <span>Grand Total:</span>
                <span className="text-rose-600">₹{getTotal().toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Payment Panel */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h3>
            
            <div className="space-y-3">
              <button
                onClick={() => handlePayment('cash')}
                disabled={cartItems.length === 0}
                className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Banknote size={24} className="text-green-600" />
                <div className="text-left">
                  <p className="font-medium">Cash Payment</p>
                  <p className="text-sm text-gray-500">Pay with cash</p>
                </div>
              </button>
              
              <button
                onClick={() => handlePayment('online')}
                disabled={cartItems.length === 0}
                className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CreditCard size={24} className="text-blue-600" />
                <div className="text-left">
                  <p className="font-medium">Online Payment</p>
                  <p className="text-sm text-gray-500">UPI / Card / Net Banking</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Modal */}
      {showInvoice && currentBill && (
        <InvoiceModal 
          bill={currentBill} 
          onClose={() => setShowInvoice(false)} 
        />
      )}
    </div>
  );
}