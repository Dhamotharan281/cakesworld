import { useState } from 'react';
import { ChefHat, Image, MessageCircle, Gift, Calculator } from 'lucide-react';

export default function CustomCakeBilling() {
  const [cakeData, setCakeData] = useState({
    name: '',
    theme: '',
    weight: '',
    flavor: 'Vanilla',
    shape: 'Round',
    creamType: 'Whipped Cream',
    eggless: false,
    photoCake: false,
    message: '',
    addOns: [],
    deliveryCharge: 0,
    urgentCharge: 0,
    designCharge: 0,
    advancePayment: 0
  });

  const flavors = ['Vanilla', 'Chocolate', 'Strawberry', 'Butterscotch', 'Red Velvet', 'Black Forest'];
  const shapes = ['Round', 'Square', 'Heart', 'Rectangle', 'Custom'];
  const creamTypes = ['Whipped Cream', 'Butter Cream', 'Fondant', 'Chocolate Ganache'];
  
  const addOns = [
    { id: 'photo', name: 'Photo Print', price: 150 },
    { id: 'candles', name: 'Candles Set', price: 50 },
    { id: 'knife', name: 'Cake Knife', price: 100 },
    { id: 'card', name: 'Greeting Card', price: 25 },
    { id: 'topper', name: 'Cake Topper', price: 200 }
  ];

  const handleInputChange = (field, value) => {
    setCakeData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddOnToggle = (addOn) => {
    setCakeData(prev => ({
      ...prev,
      addOns: prev.addOns.find(a => a.id === addOn.id)
        ? prev.addOns.filter(a => a.id !== addOn.id)
        : [...prev.addOns, addOn]
    }));
  };

  const calculateBasePrice = () => {
    const weight = parseFloat(cakeData.weight) || 0;
    const baseRate = cakeData.flavor === 'Black Forest' ? 650 : 
                    cakeData.flavor === 'Red Velvet' ? 750 : 500;
    return weight * baseRate;
  };

  const calculateTotal = () => {
    const basePrice = calculateBasePrice();
    const addOnsTotal = cakeData.addOns.reduce((sum, addOn) => sum + addOn.price, 0);
    const photoCharge = cakeData.photoCake ? 150 : 0;
    return basePrice + addOnsTotal + photoCharge + cakeData.deliveryCharge + 
           cakeData.urgentCharge + cakeData.designCharge;
  };

  const remainingBalance = calculateTotal() - cakeData.advancePayment;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3">
          <ChefHat size={24} className="text-rose-500" />
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Custom Cake Billing</h2>
            <p className="text-sm text-gray-500">Design and price custom cake orders</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cake Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cake Name</label>
                <input
                  type="text"
                  value={cakeData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Birthday Princess Cake"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Theme/Design</label>
                <input
                  type="text"
                  value={cakeData.theme}
                  onChange={(e) => handleInputChange('theme', e.target.value)}
                  placeholder="e.g., Unicorn, Superhero, Floral"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={cakeData.weight}
                  onChange={(e) => handleInputChange('weight', e.target.value)}
                  placeholder="1.0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Shape</label>
                <select
                  value={cakeData.shape}
                  onChange={(e) => handleInputChange('shape', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                >
                  {shapes.map(shape => (
                    <option key={shape} value={shape}>{shape}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Flavor & Cream */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Flavor & Cream</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Flavor</label>
                <select
                  value={cakeData.flavor}
                  onChange={(e) => handleInputChange('flavor', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                >
                  {flavors.map(flavor => (
                    <option key={flavor} value={flavor}>{flavor}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cream Type</label>
                <select
                  value={cakeData.creamType}
                  onChange={(e) => handleInputChange('creamType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                >
                  {creamTypes.map(cream => (
                    <option key={cream} value={cream}>{cream}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-6">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={cakeData.eggless}
                  onChange={(e) => handleInputChange('eggless', e.target.checked)}
                  className="rounded border-gray-300 text-rose-500 focus:ring-rose-500"
                />
                <span className="text-sm font-medium text-gray-700">Eggless</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={cakeData.photoCake}
                  onChange={(e) => handleInputChange('photoCake', e.target.checked)}
                  className="rounded border-gray-300 text-rose-500 focus:ring-rose-500"
                />
                <span className="text-sm font-medium text-gray-700">Photo Cake (+₹150)</span>
              </label>
            </div>
          </div>

          {/* Message & Add-ons */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MessageCircle size={18} />
              Message & Add-ons
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message on Cake</label>
                <input
                  type="text"
                  value={cakeData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  placeholder="e.g., Happy Birthday Princess!"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Add-ons</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {addOns.map(addOn => (
                    <label key={addOn.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cakeData.addOns.some(a => a.id === addOn.id)}
                        onChange={() => handleAddOnToggle(addOn)}
                        className="rounded border-gray-300 text-rose-500 focus:ring-rose-500"
                      />
                      <Gift size={16} className="text-gray-400" />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900">{addOn.name}</span>
                        <span className="text-sm text-green-600 ml-2">+₹{addOn.price}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Additional Charges */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Charges</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Charge</label>
                <input
                  type="number"
                  min="0"
                  value={cakeData.deliveryCharge}
                  onChange={(e) => handleInputChange('deliveryCharge', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Urgent Order Charge</label>
                <input
                  type="number"
                  min="0"
                  value={cakeData.urgentCharge}
                  onChange={(e) => handleInputChange('urgentCharge', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Extra Design Charge</label>
                <input
                  type="number"
                  min="0"
                  value={cakeData.designCharge}
                  onChange={(e) => handleInputChange('designCharge', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Price Summary */}
        <div className="space-y-6">
          {/* Cake Preview */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cake Preview</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Name:</span>
                <span className="font-medium">{cakeData.name || 'Custom Cake'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Weight:</span>
                <span className="font-medium">{cakeData.weight || '0'} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Flavor:</span>
                <span className="font-medium">{cakeData.flavor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shape:</span>
                <span className="font-medium">{cakeData.shape}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Cream:</span>
                <span className="font-medium">{cakeData.creamType}</span>
              </div>
              {cakeData.message && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Message:</span>
                  <span className="font-medium text-right">{cakeData.message}</span>
                </div>
              )}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calculator size={18} />
              Price Breakdown
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Base Price ({cakeData.weight || 0} kg):</span>
                <span className="font-medium">₹{calculateBasePrice().toLocaleString()}</span>
              </div>
              {cakeData.photoCake && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Photo Cake:</span>
                  <span className="font-medium">₹150</span>
                </div>
              )}
              {cakeData.addOns.map(addOn => (
                <div key={addOn.id} className="flex justify-between">
                  <span className="text-gray-600">{addOn.name}:</span>
                  <span className="font-medium">₹{addOn.price}</span>
                </div>
              ))}
              {cakeData.deliveryCharge > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Delivery Charge:</span>
                  <span className="font-medium">₹{cakeData.deliveryCharge}</span>
                </div>
              )}
              {cakeData.urgentCharge > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Urgent Charge:</span>
                  <span className="font-medium">₹{cakeData.urgentCharge}</span>
                </div>
              )}
              {cakeData.designCharge > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Design Charge:</span>
                  <span className="font-medium">₹{cakeData.designCharge}</span>
                </div>
              )}
              <hr className="my-3" />
              <div className="flex justify-between text-lg font-semibold">
                <span>Total Amount:</span>
                <span className="text-rose-600">₹{calculateTotal().toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Advance Payment</label>
                <input
                  type="number"
                  min="0"
                  max={calculateTotal()}
                  value={cakeData.advancePayment}
                  onChange={(e) => handleInputChange('advancePayment', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Remaining Balance:</span>
                  <span className="font-semibold text-gray-900">₹{remainingBalance.toLocaleString()}</span>
                </div>
              </div>
              <button className="w-full bg-rose-500 text-white py-2 rounded-lg hover:bg-rose-600 transition-colors font-medium">
                Generate Custom Cake Bill
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
