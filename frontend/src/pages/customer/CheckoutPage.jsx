// CheckoutPage
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, Wallet, CheckCircle, Plus } from 'lucide-react';
import useCartStore from '../../store/cartStore';
import useAuthStore from '../../store/authStore';
import { orderAPI } from '../../services/api';
import toast from 'react-hot-toast';

export function CheckoutPage() {
  const [step, setStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [placing, setPlacing] = useState(false);
  const { items, getSubtotal, clearCart, selectedBranch } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const subtotal = getSubtotal();
  const deliveryCharge = subtotal >= 500 ? 0 : 50;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryCharge + tax;

  const MOCK_ADDRESSES = [
    { _id: 'a1', label: 'Home', fullName: user?.name, line1: '14/2, Rose Street', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', isDefault: true },
    { _id: 'a2', label: 'Work', fullName: user?.name, line1: '55, Tech Park, OMR', city: 'Chennai', state: 'Tamil Nadu', pincode: '600119' },
  ];

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return; }
    if (!selectedBranch) { toast.error('Please select a branch first'); return; }
    setPlacing(true);
    try {
      const orderData = {
        items: items.map(i => ({ productId: i.product._id, quantity: i.quantity, cakeMessage: i.cakeMessage, celebrationFor: i.celebrationFor, toppings: i.toppings || [] })),
        deliveryAddress: selectedAddress,
        branchId: selectedBranch._id,
        paymentMethod,
      };
      const { data } = await orderAPI.place(orderData);
      clearCart();
      toast.success(`Order #${data.order.orderNumber} placed! 🎂`);
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed. Try again.');
    }
    setPlacing(false);
  };

  const addresses = user?.addresses?.length > 0 ? user.addresses : MOCK_ADDRESSES;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="section-title mb-8">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center gap-4 mb-8">
        {[{ n: 1, label: 'Address' }, { n: 2, label: 'Payment' }, { n: 3, label: 'Confirm' }].map((s, i) => (
          <div key={s.n} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= s.n ? 'bg-rose-500 text-white' : 'bg-gray-200 text-gray-500'}`}>{step > s.n ? <CheckCircle size={16} /> : s.n}</div>
            <span className={`text-sm font-medium hidden sm:block ${step >= s.n ? 'text-rose-600' : 'text-gray-400'}`}>{s.label}</span>
            {i < 2 && <div className={`flex-1 h-0.5 w-12 ${step > s.n ? 'bg-rose-400' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4"><MapPin size={18} className="text-rose-500" /> Select Delivery Address</h2>
              {addresses.map(addr => (
                <label key={addr._id} className={`flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${selectedAddress?._id === addr._id ? 'border-rose-500 bg-rose-50' : 'border-gray-200 hover:border-rose-200 bg-white'}`}>
                  <input type="radio" checked={selectedAddress?._id === addr._id} onChange={() => setSelectedAddress(addr)} className="mt-1 accent-rose-500" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-gray-900">{addr.label}</span>
                      {addr.isDefault && <span className="text-xs bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full font-medium">Default</span>}
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5">{addr.line1}, {addr.city}, {addr.state} - {addr.pincode}</p>
                  </div>
                </label>
              ))}
              <button className="flex items-center gap-2 text-rose-500 hover:text-rose-600 font-semibold text-sm p-4 border-2 border-dashed border-rose-200 rounded-2xl w-full justify-center hover:bg-rose-50 transition-colors">
                <Plus size={16} /> Add New Address
              </button>
              <button onClick={() => setStep(2)} disabled={!selectedAddress} className="btn-primary w-full mt-2 disabled:opacity-50">
                Continue to Payment →
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4"><CreditCard size={18} className="text-rose-500" /> Payment Method</h2>
              {[
                { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives', icon: '💵' },
                { id: 'paypal', label: 'PayPal', desc: 'Secure payment via PayPal', icon: '💳' },
                { id: 'wallet', label: 'Wallet Points', desc: `You have ${user?.walletPoints || 0} points (₹${user?.walletPoints || 0})`, icon: '👛' },
              ].map(p => (
                <label key={p.id} className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === p.id ? 'border-rose-500 bg-rose-50' : 'border-gray-200 hover:border-rose-200 bg-white'}`}>
                  <input type="radio" checked={paymentMethod === p.id} onChange={() => setPaymentMethod(p.id)} className="accent-rose-500" />
                  <span className="text-2xl">{p.icon}</span>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{p.label}</p>
                    <p className="text-gray-500 text-xs">{p.desc}</p>
                  </div>
                </label>
              ))}
              <div className="flex gap-3 mt-2">
                <button onClick={() => setStep(1)} className="btn-secondary flex-1">← Back</button>
                <button onClick={() => setStep(3)} className="btn-primary flex-1">Review Order →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-white rounded-2xl p-6 shadow-card space-y-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2"><CheckCircle size={18} className="text-rose-500" /> Order Review</h2>
              {items.map(item => (
                <div key={item.key} className="flex items-center gap-4 py-3 border-b border-gray-100">
                  <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-2xl">🎂</div>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-gray-900">{item.product.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-gray-900">₹{(item.product.offerPrice || item.product.price) * item.quantity}</p>
                </div>
              ))}
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-secondary flex-1">← Back</button>
                <button onClick={handlePlaceOrder} disabled={placing} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {placing ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Placing...</> : '🎂 Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-2xl p-5 shadow-card h-fit">
          <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm">
            {[['Subtotal', `₹${subtotal}`], ['Delivery', deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`], ['Tax (5%)', `₹${tax}`]].map(([l, v]) => (
              <div key={l} className="flex justify-between text-gray-600"><span>{l}</span><span className={v === 'FREE' ? 'text-green-600 font-semibold' : ''}>{v}</span></div>
            ))}
            <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-gray-900 text-base">
              <span>Total</span><span>₹{total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Orders Page ───
export function OrdersPage() {
  const ORDERS = [
    { _id: 'o1', orderNumber: 'MA00021', status: 'delivered', total: 799, createdAt: new Date(), items: [{ name: 'Chocolate Truffle Cake', quantity: 1, price: 799 }] },
    { _id: 'o2', orderNumber: 'MA00022', status: 'preparing', total: 649, createdAt: new Date(), items: [{ name: 'Strawberry Dream', quantity: 1, price: 649 }] },
  ];
  const STATUS_STYLE = {
    pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700',
    preparing: 'bg-orange-100 text-orange-700', delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-600',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="section-title mb-8">My Orders</h1>
      <div className="space-y-4">
        {ORDERS.map(order => (
          <div key={order._id} className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-2xl">🎂</div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">#{order.orderNumber}</span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLE[order.status] || 'bg-gray-100 text-gray-600'}`}>{order.status}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">{order.items.map(i => `${i.name} × ${i.quantity}`).join(', ')}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-display font-bold text-xl text-gray-900">₹{order.total}</p>
                <div className="flex gap-2 mt-2">
                  <button className="text-xs bg-gray-100 text-gray-600 hover:bg-gray-200 px-3 py-1.5 rounded-lg font-medium transition-colors">Re-order</button>
                  {order.status === 'delivered' && (
                    <button className="text-xs bg-rose-100 text-rose-600 hover:bg-rose-200 px-3 py-1.5 rounded-lg font-medium transition-colors">Rate</button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Account Page ───
export function AccountPage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="section-title mb-8">My Account</h1>
      <div className="grid sm:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-card">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-rose-400 to-rose-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-gray-900">{user?.name}</h2>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              <p className="text-xs mt-1 text-rose-500 font-semibold">👛 {user?.walletPoints || 0} Loyalty Points</p>
            </div>
          </div>
          <div className="space-y-3">
            {[['My Orders', () => navigate('/orders')], ['Saved Addresses', null], ['Loyalty Points', null], ['Help & Support', null]].map(([label, action]) => (
              <button key={label} onClick={action} className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-rose-50 hover:text-rose-600 text-gray-700 font-medium text-sm transition-colors">
                {label} <span>→</span>
              </button>
            ))}
            <button onClick={() => { logout(); navigate('/'); }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-red-50 text-red-500 font-medium text-sm transition-colors">
              Logout <span>→</span>
            </button>
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-rose-50 rounded-2xl p-5 border border-rose-100">
            <h3 className="font-semibold text-gray-900 mb-1">🎉 Loyalty Points</h3>
            <p className="text-3xl font-display font-bold text-rose-500">{user?.walletPoints || 0}</p>
            <p className="text-gray-500 text-sm mt-1">Earn 1 point per ₹100 spent. Redeem anytime!</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-card">
            <h3 className="font-semibold text-gray-900 mb-3">Quick Stats</h3>
            <div className="space-y-2 text-sm">
              {[['Total Orders', user?.totalOrders || 0], ['Member Since', 'Jan 2024']].map(([l, v]) => (
                <div key={l} className="flex justify-between text-gray-600">
                  <span>{l}</span><span className="font-semibold text-gray-900">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
