import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, ShoppingCart, Heart, Flame, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import useCartStore from '../../store/cartStore';
import useCustomerSignalsStore from '../../store/customerSignalsStore';

const CAKE_EMOJIS = {
  chocolate: '🍫', vanilla: '🌸', strawberry: '🍓', butterscotch: '🧈',
  red_velvet: '❤️', pineapple: '🍍', mango: '🥭', mixed: '🎂', other: '🎂',
};

const CAKE_COLORS = {
  chocolate: 'from-amber-800/20 to-amber-900/10',
  vanilla: 'from-yellow-200/30 to-amber-100/20',
  strawberry: 'from-rose-300/30 to-pink-200/20',
  butterscotch: 'from-amber-300/30 to-yellow-200/20',
  red_velvet: 'from-red-400/20 to-rose-300/10',
  pineapple: 'from-yellow-300/30 to-lime-200/20',
  mango: 'from-orange-300/30 to-yellow-200/20',
  mixed: 'from-rose-200/30 to-purple-200/20',
  other: 'from-rose-200/30 to-pink-100/20',
};

export default function ProductCard({ product }) {
  const [isAdding, setIsAdding] = useState(false);
  const { addItem } = useCartStore();
  const { isFavorite, toggleFavorite } = useCustomerSignalsStore();
  const isWishlisted = isFavorite(product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdding(true);
    addItem(product);
    setTimeout(() => setIsAdding(false), 800);
  };

  const price = product.offerPrice || product.price;
  const discountPercent = product.offerPrice
    ? Math.round(((product.price - product.offerPrice) / product.price) * 100)
    : 0;
  const emoji = CAKE_EMOJIS[product.flavour] || '🎂';
  const bgGradient = CAKE_COLORS[product.flavour] || CAKE_COLORS.other;

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleFavorite(product);
    toast.success(
      added
        ? `${product.name} added to favorites`
        : `${product.name} removed from favorites`,
      { icon: added ? '❤️' : '🗑️' }
    );
  };

  return (
    <Link to={`/products/${product._id}`} className="product-card group block">
      {/* Image Area */}
      <div className={`relative h-52 bg-gradient-to-br ${bgGradient} overflow-hidden`}>
        {product.images && product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="product-img w-full h-full object-cover transition-transform duration-500"
          />
        ) : product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt={product.name}
            className="product-img w-full h-full object-cover transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <span className="text-gray-400 text-sm">No Image</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isBestseller && (
            <span className="bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
              <Flame size={11} /> Bestseller
            </span>
          )}
          {product.isNew && (
            <span className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
              <Sparkles size={11} /> New
            </span>
          )}
          {discountPercent > 0 && (
            <span className="bg-rose-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={handleWishlistToggle}
          className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
        >
          <Heart size={15} className={isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-gray-400'} />
        </button>

        {/* Veg/Non-veg indicator */}
        <div className="absolute bottom-3 left-3">
          <span className={`w-5 h-5 border-2 rounded flex items-center justify-center ${product.type === 'veg' ? 'border-green-600 bg-white' : 'border-red-600 bg-white'}`}>
            <span className={`w-2.5 h-2.5 rounded-full ${product.type === 'veg' ? 'bg-green-600' : 'bg-red-600'}`} />
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-1 group-hover:text-rose-600 transition-colors">
          {product.name}
        </h3>

        <div className="flex items-center gap-3 mb-3">
          {product.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star size={13} className="text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-semibold text-gray-700">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-gray-400">({product.totalReviews})</span>
            </div>
          )}
          {product.preparationTime && (
            <div className="flex items-center gap-1 text-gray-400">
              <Clock size={12} />
              <span className="text-xs">{product.preparationTime} min</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="font-display font-bold text-gray-900 text-lg">₹{price}</span>
            {product.offerPrice && (
              <span className="text-gray-400 text-sm line-through ml-2">₹{product.price}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
              isAdding
                ? 'bg-green-500 text-white scale-95'
                : 'bg-rose-500 hover:bg-rose-600 text-white hover:shadow-md'
            }`}
          >
            {isAdding ? (
              <>✓ Added</>
            ) : (
              <><ShoppingCart size={15} /> Add</>
            )}
          </button>
        </div>
      </div>
    </Link>
  );
}
