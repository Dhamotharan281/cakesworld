import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Tag } from 'lucide-react';
import useCartStore from '../../store/cartStore';
import useAuthStore from '../../store/authStore';

const CAKE_EMOJIS = { chocolate: '🍫', vanilla: '🌸', strawberry: '🍓', butterscotch: '🧈', red_velvet: '❤️', pineapple: '🍍', mango: '🥭', mixed: '🎂', other: '🎂' };

export default function CartPage() {
  const { items, removeItem, updateQuantity, getSubtotal, isEmpty } = useCartStore();
  const { token } = useAuthStore();
  const navigate = useNavigate();

  const subtotal = getSubtotal();
  const deliveryCharge = subtotal >= 500 ? 0 : 50;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryCharge + tax;

  if (isEmpty()) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="font-display text-3xl font-bold text-gray-900 mb-3">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added any cakes yet!</p>
        <Link to="/products" className="btn-primary inline-flex items-center gap-2">
          Browse Cakes <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="section-title mb-8">Your Cart</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => {
            const price = item.product.offerPrice || item.product.price;
            const toppingTotal = (item.toppings || []).reduce((s, t) => s + t.price, 0);
            const itemTotal = (price + toppingTotal) * item.quantity;
            const emoji = CAKE_EMOJIS[item.product.flavour] || '🎂';

            return (
              <div key={item.key} className="bg-white rounded-2xl p-5 shadow-card flex gap-4">
                <div className="w-20 h-20 bg-rose-50 rounded-xl flex items-center justify-center text-4xl flex-shrink-0">
                  {emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{item.product.name}</h3>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className={`w-3 h-3 border rounded flex items-center justify-center ${item.product.type === 'veg' ? 'border-green-600' : 'border-red-600'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${item.product.type === 'veg' ? 'bg-green-600' : 'bg-red-600'}`} />
                        </span>
                        <span className="text-xs text-gray-500 capitalize">{item.product.type === 'veg' ? 'Veg' : 'Non-Veg'}</span>
                      </div>
                    </div>
                    <button onClick={() => removeItem(item.key)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {item.toppings?.length > 0 && (
                    <p className="text-xs text-rose-500 mt-1">+ {item.toppings.map(t => t.name).join(', ')}</p>
                  )}
                  {item.cakeMessage && (
                    <p className="text-xs text-gray-500 mt-0.5 italic">Message: "{item.cakeMessage}"</p>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                      <button onClick={() => updateQuantity(item.key, item.quantity - 1)} className="px-3 py-2 hover:bg-gray-100 transition-colors">
                        <Minus size={14} />
                      </button>
                      <span className="px-4 font-bold text-gray-900 text-sm">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.key, item.quantity + 1)} className="px-3 py-2 hover:bg-gray-100 transition-colors">
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="font-display font-bold text-gray-900">₹{itemTotal}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="bg-white rounded-2xl p-5 shadow-card">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Tag size={16} className="text-rose-500" /> Apply Coupon
            </h3>
            <div className="flex gap-2">
              <input placeholder="Enter coupon code" className="input-field text-sm py-2.5 flex-1" />
              <button className="px-4 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-semibold hover:bg-rose-600 transition-colors">Apply</button>
            </div>
          </div>

          {/* Bill Summary */}
          <div className="bg-white rounded-2xl p-5 shadow-card">
            <h3 className="font-semibold text-gray-900 mb-4">Bill Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Item Total</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Charge</span>
                <span className={deliveryCharge === 0 ? 'text-green-600 font-semibold' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST (5%)</span>
                <span>₹{tax}</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-gray-900 text-base">
                <span>Total Amount</span>
                <span>₹{total}</span>
              </div>
            </div>

            {deliveryCharge > 0 && (
              <p className="text-xs text-amber-600 bg-amber-50 rounded-lg p-2.5 mt-3">
                Add ₹{500 - subtotal} more for free delivery! 🎁
              </p>
            )}

            <button
              onClick={() => token ? navigate('/checkout') : navigate('/login')}
              className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
            >
              {token ? 'Proceed to Checkout' : 'Login to Checkout'} <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
