// ProductDetailPage
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Clock, ShoppingCart, Share2, Heart, ChevronLeft, Plus, Minus, MessageSquare } from 'lucide-react';
import { productAPI } from '../../services/api';
import useCartStore from '../../store/cartStore';
import toast from 'react-hot-toast';

const CAKE_EMOJIS = { chocolate: '🍫', vanilla: '🌸', strawberry: '🍓', butterscotch: '🧈', red_velvet: '❤️', pineapple: '🍍', mango: '🥭', mixed: '🎂', other: '🎂' };
const MOCK = { _id: 'demo', name: 'Chocolate Truffle Cake', price: 799, offerPrice: 649, description: 'A rich, indulgent chocolate truffle cake layered with velvety dark chocolate ganache and topped with hand-crafted chocolate truffles. Perfect for birthdays and celebrations.', type: 'veg', flavour: 'chocolate', rating: 4.9, totalReviews: 284, preparationTime: 60, weight: '1 kg', servings: '8-10', isBestseller: true, toppings: [{ name: 'Extra Chocolate Drizzle', price: 100 }, { name: 'Sprinkles', price: 50 }, { name: 'Fresh Berries', price: 150 }], ingredients: ['Dark Chocolate', 'Butter', 'Eggs', 'Sugar', 'Cream'], allergens: ['Dairy', 'Eggs', 'Gluten'] };

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [cakeMessage, setCakeMessage] = useState('');
  const [celebrationFor, setCelebrationFor] = useState('');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { addItem } = useCartStore();

  useEffect(() => {
    productAPI.getOne(id)
      .then(({ data }) => setProduct(data.product))
      .catch(() => setProduct({ ...MOCK, _id: id }))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12 text-center"><div className="skeleton h-96 w-full rounded-2xl" /></div>;
  if (!product) return null;

  const price = product.offerPrice || product.price;
  const emoji = CAKE_EMOJIS[product.flavour] || '🎂';
  const toppingTotal = selectedToppings.reduce((s, t) => s + t.price, 0);
  const total = (price + toppingTotal) * quantity;

  const toggleTopping = (topping) => {
    setSelectedToppings(prev =>
      prev.find(t => t.name === topping.name)
        ? prev.filter(t => t.name !== topping.name)
        : [...prev, topping]
    );
  };

  const handleAddToCart = () => {
    addItem(product, quantity, { cakeMessage, celebrationFor, toppings: selectedToppings });
    navigate('/cart');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-rose-600 mb-6 transition-colors">
        <ChevronLeft size={20} /> Back to cakes
      </button>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Image */}
        <div className="space-y-4">
          <div className="aspect-square bg-gradient-to-br from-rose-100 to-pink-50 rounded-3xl flex items-center justify-center relative overflow-hidden">
            <span className="text-[10rem] filter drop-shadow-xl">{emoji}</span>
            {product.isBestseller && (
              <div className="absolute top-4 left-4 bg-orange-500 text-white text-sm font-bold px-3 py-1.5 rounded-xl">🔥 Bestseller</div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold text-gray-900">{product.name}</h1>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1">
                  <Star size={16} className="text-yellow-400 fill-yellow-400" />
                  <span className="font-semibold text-gray-800">{product.rating}</span>
                  <span className="text-gray-400 text-sm">({product.totalReviews} reviews)</span>
                </div>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Clock size={14} /> {product.preparationTime} min
                </div>
              </div>
            </div>
            <button onClick={() => setIsWishlisted(!isWishlisted)} className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-rose-300 transition-colors flex-shrink-0">
              <Heart size={18} className={isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-gray-400'} />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-display text-4xl font-bold text-gray-900">₹{price}</span>
            {product.offerPrice && <span className="text-xl text-gray-400 line-through">₹{product.price}</span>}
            {product.offerPrice && (
              <span className="bg-green-100 text-green-700 text-sm font-bold px-2.5 py-1 rounded-lg">
                {Math.round(((product.price - product.offerPrice) / product.price) * 100)}% OFF
              </span>
            )}
          </div>

          <p className="text-gray-600 leading-relaxed">{product.description}</p>

          {/* Meta */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Weight', value: product.weight || '1 kg' },
              { label: 'Serves', value: product.servings || '8-10' },
              { label: 'Type', value: product.type === 'veg' ? '🟢 Veg' : '🔴 Non-Veg' },
            ].map(m => (
              <div key={m.label} className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-gray-400 text-xs">{m.label}</p>
                <p className="font-semibold text-gray-800 text-sm mt-0.5">{m.value}</p>
              </div>
            ))}
          </div>

          {/* Toppings */}
          {product.toppings?.length > 0 && (
            <div>
              <p className="font-semibold text-gray-900 mb-3">Add Toppings</p>
              <div className="space-y-2">
                {product.toppings.map(t => (
                  <label key={t.name} className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border-2 transition-all ${selectedToppings.find(s => s.name === t.name) ? 'border-rose-400 bg-rose-50' : 'border-gray-100 hover:border-rose-200'}`}>
                    <div className="flex items-center gap-3">
                      <input type="checkbox" checked={!!selectedToppings.find(s => s.name === t.name)} onChange={() => toggleTopping(t)} className="w-4 h-4 accent-rose-500" />
                      <span className="text-sm font-medium text-gray-700">{t.name}</span>
                    </div>
                    <span className="text-sm font-semibold text-rose-600">+₹{t.price}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Cake Message */}
          <div>
            <label className="font-semibold text-gray-900 block mb-2 flex items-center gap-2">
              <MessageSquare size={16} className="text-rose-500" /> Cake Message (Optional)
            </label>
            <input value={cakeMessage} onChange={e => setCakeMessage(e.target.value)}
              placeholder="Happy Birthday, Priya! 🎂"
              className="input-field" maxLength={50} />
          </div>

          <div>
            <label className="font-semibold text-gray-900 block mb-2">Celebrating for?</label>
            <input value={celebrationFor} onChange={e => setCelebrationFor(e.target.value)}
              placeholder="e.g. Birthday, Anniversary, Baby Shower..." className="input-field" />
          </div>

          {/* Quantity + Add to Cart */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-3 hover:bg-gray-100 transition-colors">
                <Minus size={16} />
              </button>
              <span className="px-5 font-bold text-gray-900">{quantity}</span>
              <button onClick={() => setQuantity(q => q + 1)} className="px-4 py-3 hover:bg-gray-100 transition-colors">
                <Plus size={16} />
              </button>
            </div>
            <button onClick={handleAddToCart}
              className="flex-1 btn-primary flex items-center justify-center gap-2 text-base">
              <ShoppingCart size={20} /> Add to Cart — ₹{total}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;
