import { useState } from 'react';
import { User, Phone, Mail, MapPin, Calendar, Clock, Save, FileText, RotateCcw } from 'lucide-react';
import { generateBillNumber } from '../../data/billingMockData';

export default function CreateBill() {
  const [billData, setBillData] = useState({
    billNumber: generateBillNumber(),
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().split(' ')[0].slice(0, 5),
    branchName: 'Chennai Main',
    companyName: 'MA Cake Platform',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerType: 'guest',
    orderType: 'takeaway',
    deliveryDate: '',
    deliveryTime: '',
    salesPerson: '',
    notes: ''
  });

  const handleInputChange = (field, value) => {
    setBillData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveDraft = () => {
    console.log('Saving draft:', billData);
    alert('Bill saved as draft!');
  };

  const handleGenerateBill = () => {
    console.log('Generating bill:', billData);
    alert('Bill generated successfully!');
  };

  const handleReset = () => {
    setBillData({
      billNumber: generateBillNumber(),
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().split(' ')[0].slice(0, 5),
      branchName: 'Chennai Main',
      companyName: 'MA Cake Platform',
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      customerType: 'guest',
      orderType: 'takeaway',
      deliveryDate: '',
      deliveryTime: '',
      salesPerson: '',
      notes: ''
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Create New Bill</h2>
            <p className="text-sm text-gray-500 mt-1">Generate invoice for walk-in, online, or phone orders</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <RotateCcw size={16} />
              Reset
            </button>
            <button
              onClick={handleSaveDraft}
              className="flex items-center gap-2 px-4 py-2 text-blue-600 bg-blue-100 rounded-lg hover:bg-blue-200 transition-colors"
            >
              <Save size={16} />
              Save Draft
            </button>
            <button
              onClick={handleGenerateBill}
              className="flex items-center gap-2 px-4 py-2 text-white bg-rose-500 rounded-lg hover:bg-rose-600 transition-colors"
            >
              <FileText size={16} />
              Generate Bill
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bill Information */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Bill Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bill Number</label>
              <input
                type="text"
                value={billData.billNumber}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={billData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input
                  type="time"
                  value={billData.time}
                  onChange={(e) => handleInputChange('time', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Branch Name</label>
              <select
                value={billData.branchName}
                onChange={(e) => handleInputChange('branchName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
              >
                <option value="Chennai Main">Chennai Main</option>
                <option value="Bangalore HSR">Bangalore HSR</option>
                <option value="Mumbai Andheri">Mumbai Andheri</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sales Person</label>
              <input
                type="text"
                value={billData.salesPerson}
                onChange={(e) => handleInputChange('salesPerson', e.target.value)}
                placeholder="Enter employee name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Customer Information */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <User size={18} />
            Customer Information
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name *</label>
              <input
                type="text"
                value={billData.customerName}
                onChange={(e) => handleInputChange('customerName', e.target.value)}
                placeholder="Enter customer name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="tel"
                  value={billData.customerPhone}
                  onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email (Optional)</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="email"
                  value={billData.customerEmail}
                  onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                  placeholder="Enter email address"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer Type</label>
              <select
                value={billData.customerType}
                onChange={(e) => handleInputChange('customerType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
              >
                <option value="guest">Guest Customer</option>
                <option value="registered">Registered Customer</option>
                <option value="corporate">Corporate Customer</option>
              </select>
            </div>
          </div>
        </div>

        {/* Order & Delivery Information */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin size={18} />
            Order & Delivery
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Order Type</label>
              <select
                value={billData.orderType}
                onChange={(e) => handleInputChange('orderType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
              >
                <option value="dine_in">Dine In</option>
                <option value="takeaway">Takeaway</option>
                <option value="delivery">Home Delivery</option>
                <option value="pre_order">Pre Order</option>
              </select>
            </div>
            
            {(billData.orderType === 'delivery' || billData.orderType === 'pre_order') && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date</label>
                  <div className="relative">
                    <Calendar size={16} className="absolute left-3 top-3 text-gray-400" />
                    <input
                      type="date"
                      value={billData.deliveryDate}
                      onChange={(e) => handleInputChange('deliveryDate', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Time</label>
                  <div className="relative">
                    <Clock size={16} className="absolute left-3 top-3 text-gray-400" />
                    <input
                      type="time"
                      value={billData.deliveryTime}
                      onChange={(e) => handleInputChange('deliveryTime', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Special Instructions & Notes</h3>
        <textarea
          value={billData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          placeholder="Enter any special instructions, cake message, or additional notes..."
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 resize-none"
        />
      </div>

      {/* Summary Panel */}
      <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl p-6 border border-rose-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Bill Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Bill Number</p>
            <p className="font-semibold text-gray-900">{billData.billNumber}</p>
          </div>
          <div>
            <p className="text-gray-600">Customer</p>
            <p className="font-semibold text-gray-900">{billData.customerName || 'Not specified'}</p>
          </div>
          <div>
            <p className="text-gray-600">Order Type</p>
            <p className="font-semibold text-gray-900 capitalize">{billData.orderType.replace('_', ' ')}</p>
          </div>
          <div>
            <p className="text-gray-600">Branch</p>
            <p className="font-semibold text-gray-900">{billData.branchName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
