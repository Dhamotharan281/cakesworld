import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Star, Clock, Truck, Shield, Cake, Sparkles, ChevronRight, MapPin, Heart } from 'lucide-react';
import { productAPI, categoryAPI, branchAPI } from '../../services/api';
import ProductCard from '../../components/customer/ProductCard';
import BranchSelector from '../../components/customer/BranchSelector';
import useCartStore from '../../store/cartStore';

const HERO_CAKES = [
  { name: 'Chocolate Truffle', subtitle: 'Rich & Decadent', price: '₹799', color: 'from-amber-900 to-rose-900', emoji: '🍫' },
  { name: 'Strawberry Dream', subtitle: 'Fresh & Fruity', price: '₹649', color: 'from-rose-400 to-pink-600', emoji: '🍓' },
  { name: 'Vanilla Bliss', subtitle: 'Classic & Creamy', price: '₹549', color: 'from-amber-300 to-yellow-500', emoji: '🌸' },
];

const FEATURES = [
  { icon: Clock, title: '60 Min Delivery', desc: 'Fresh to your doorstep', color: 'text-rose-500 bg-rose-50' },
  { icon: Shield, title: '100% Fresh', desc: 'Made daily, no preservatives', color: 'text-emerald-500 bg-emerald-50' },
  { icon: Truck, title: 'Free Delivery', desc: 'On orders above ₹500', color: 'text-blue-500 bg-blue-50' },
  { icon: Star, title: '4.9★ Rating', desc: '10,000+ happy customers', color: 'text-amber-500 bg-amber-50' },
];

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);
  const [showBranchSelector, setShowBranchSelector] = useState(false);
  const { selectedBranch } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, catsRes, branchesRes] = await Promise.all([
          productAPI.getAll({ featured: true, limit: 8 }),
          categoryAPI.getAll(),
          branchAPI.getAll({ active: true }),
        ]);
        setFeaturedProducts(productsRes.data.products || []);
        setCategories(catsRes.data.categories || []);
        setBranches(branchesRes.data.branches || []);
      } catch (e) {
        // Use mock data for preview
        setCategories([
          { _id: '1', name: 'Birthday Cakes', icon: '🎂', productCount: 24 },
          { _id: '2', name: 'Wedding Cakes', icon: '💍', productCount: 18 },
          { _id: '3', name: 'Designer Cakes', icon: '✨', productCount: 32 },
          { _id: '4', name: 'Cupcakes', icon: '🧁', productCount: 45 },
          { _id: '5', name: 'Photo Cakes', icon: '📷', productCount: 12 },
          { _id: '6', name: 'Cheesecakes', icon: '🍰', productCount: 8 },
        ]);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setHeroIndex(i => (i + 1) % HERO_CAKES.length), 4000);
    return () => clearInterval(interval);
  }, []);

  const hero = HERO_CAKES[heroIndex];

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className={`relative min-h-[85vh] bg-gradient-to-br ${hero.color} transition-all duration-1000 flex items-center overflow-hidden`}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* Floating decorative elements */}
        <div className="absolute top-20 left-10 text-6xl animate-float" style={{ animationDelay: '0s' }}>🎂</div>
        <div className="absolute top-40 right-20 text-5xl animate-float" style={{ animationDelay: '1s' }}>✨</div>
        <div className="absolute bottom-20 left-1/4 text-4xl animate-float" style={{ animationDelay: '2s' }}>🌸</div>
        <div className="absolute bottom-40 right-1/3 text-5xl animate-float" style={{ animationDelay: '0.5s' }}>🎀</div>

        <div className="relative max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center w-full">
          {/* Left Content */}
          <div className="text-white space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-medium">
              <Sparkles size={16} className="text-yellow-300" />
              <span>Freshly Baked Every Day</span>
            </div>

            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
              Cakes That
              <br />
              <span className="text-yellow-300 italic">{hero.name}</span>
            </h1>

            <p className="text-white/80 text-lg md:text-xl max-w-md leading-relaxed">
              {hero.subtitle} — handcrafted by our master bakers using the finest ingredients for your most special moments.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to="/products" className="inline-flex items-center gap-2 bg-white text-rose-600 font-bold px-8 py-4 rounded-2xl hover:bg-rose-50 transition-all shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95">
                Explore Cakes <ArrowRight size={18} />
              </Link>
              <button
                onClick={() => setShowBranchSelector(true)}
                className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white font-semibold px-6 py-4 rounded-2xl hover:bg-white/30 transition-all border border-white/30"
              >
                <MapPin size={18} />
                {selectedBranch ? selectedBranch.name : 'Select Branch'}
              </button>
            </div>

            {/* Stats */}
            <div className="flex gap-8 pt-4">
              {[['10K+', 'Happy Customers'], ['50+', 'Cake Varieties'], ['4.9★', 'Average Rating']].map(([stat, label]) => (
                <div key={label}>
                  <div className="font-display text-2xl font-bold text-yellow-300">{stat}</div>
                  <div className="text-white/70 text-sm">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right - Cake Display */}
          <div className="hidden md:flex justify-center items-center">
            <div className="relative w-80 h-80">
              {/* Outer glow ring */}
              <div className="absolute inset-0 bg-white/10 rounded-full animate-pulse-soft blur-xl" />
              {/* Main circle */}
              <div className="absolute inset-8 bg-white/20 rounded-full backdrop-blur-sm border border-white/30 flex items-center justify-center">
                <span className="text-9xl filter drop-shadow-lg animate-float">{hero.emoji}</span>
              </div>
              {/* Price tag */}
              <div className="absolute -bottom-4 right-8 bg-yellow-400 text-yellow-900 font-bold text-lg px-4 py-2 rounded-2xl shadow-lg">
                From {hero.price}
              </div>
              {/* Dots */}
              <div className="absolute bottom-10 left-0 flex gap-2">
                {HERO_CAKES.map((_, i) => (
                  <button key={i} onClick={() => setHeroIndex(i)}
                    className={`w-2 h-2 rounded-full transition-all ${i === heroIndex ? 'bg-white w-6' : 'bg-white/40'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Strip */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${f.color}`}>
                  <f.icon size={20} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{f.title}</p>
                  <p className="text-gray-500 text-xs">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-rose-500 font-semibold text-sm uppercase tracking-widest mb-2">Browse by</p>
            <h2 className="section-title">Cake Categories</h2>
          </div>
          <Link to="/products" className="flex items-center gap-1 text-rose-500 hover:text-rose-600 font-semibold text-sm">
            View All <ChevronRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat._id}`}
              className="group flex flex-col items-center gap-3 p-4 rounded-2xl bg-gradient-to-b from-rose-50 to-white hover:from-rose-100 border border-rose-100 hover:border-rose-200 hover:shadow-lg transition-all"
            >
              <div className="text-4xl group-hover:scale-110 transition-transform">{cat.icon || '🎂'}</div>
              <div className="text-center">
                <p className="font-semibold text-gray-900 text-sm leading-tight">{cat.name}</p>
                <p className="text-gray-400 text-xs mt-0.5">{cat.productCount} cakes</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gradient-to-b from-rose-50/50 to-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-rose-500 font-semibold text-sm uppercase tracking-widest mb-2">Our Best</p>
              <h2 className="section-title">Featured Cakes</h2>
            </div>
            <Link to="/products" className="flex items-center gap-1 text-rose-500 hover:text-rose-600 font-semibold text-sm">
              View All <ChevronRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden">
                  <div className="skeleton h-56 w-full" />
                  <div className="p-4 space-y-2">
                    <div className="skeleton h-5 w-3/4 rounded" />
                    <div className="skeleton h-4 w-1/2 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No featured products available yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* Special Offer Banner */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-600 via-rose-500 to-pink-500 p-8 md:p-12">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-20 translate-x-20" />
          <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-white/10 rounded-full translate-y-20" />
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-white text-center md:text-left">
              <p className="text-rose-200 font-semibold text-sm uppercase tracking-widest mb-2">Limited Time Offer</p>
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-3">20% OFF</h2>
              <p className="text-rose-100 text-lg">On your first custom cake order!</p>
              <p className="text-rose-200 text-sm mt-2">Use code: <span className="bg-white text-rose-600 px-2 py-0.5 rounded font-bold">FIRSTCAKE</span></p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <span className="text-8xl animate-float">🎂</span>
              <Link to="/products" className="bg-white text-rose-600 font-bold px-8 py-3 rounded-2xl hover:bg-rose-50 transition-all shadow-lg hover:shadow-xl">
                Order Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-rose-500 font-semibold text-sm uppercase tracking-widest mb-2">Happy Customers</p>
          <h2 className="section-title">What Our Customers Say</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all border border-rose-50">
              <div className="flex gap-1 mb-3">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} size={16} className="text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-4 italic">"{t.comment}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-rose-600 rounded-full flex items-center justify-center text-white font-bold">
                  {t.name[0]}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                  <p className="text-gray-400 text-xs">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Branch Selector Modal */}
      {showBranchSelector && (
        <BranchSelector branches={branches} onClose={() => setShowBranchSelector(false)} />
      )}
    </div>
  );
}

const MOCK_PRODUCTS = [
  { _id: 'm1', name: 'Chocolate Truffle Cake', price: 799, offerPrice: 649, thumbnail: null, type: 'veg', rating: 4.9, totalReviews: 284, isNew: false, isBestseller: true, flavour: 'chocolate', preparationTime: 60 },
  { _id: 'm2', name: 'Strawberry Cream Cake', price: 699, offerPrice: null, thumbnail: null, type: 'veg', rating: 4.7, totalReviews: 156, isNew: true, isBestseller: false, flavour: 'strawberry', preparationTime: 45 },
  { _id: 'm3', name: 'Red Velvet Delight', price: 849, offerPrice: 749, thumbnail: null, type: 'veg', rating: 4.8, totalReviews: 203, isNew: false, isBestseller: true, flavour: 'red_velvet', preparationTime: 90 },
  { _id: 'm4', name: 'Mango Passion Cake', price: 599, offerPrice: null, thumbnail: null, type: 'veg', rating: 4.6, totalReviews: 98, isNew: true, isBestseller: false, flavour: 'mango', preparationTime: 45 },
  { _id: 'm5', name: 'Butterscotch Dream', price: 729, offerPrice: 599, thumbnail: null, type: 'veg', rating: 4.8, totalReviews: 177, isNew: false, isBestseller: false, flavour: 'butterscotch', preparationTime: 60 },
  { _id: 'm6', name: 'Black Forest Cake', price: 899, offerPrice: 799, thumbnail: null, type: 'non_veg', rating: 4.9, totalReviews: 321, isNew: false, isBestseller: true, flavour: 'chocolate', preparationTime: 120 },
  { _id: 'm7', name: 'Pineapple Delight', price: 549, offerPrice: null, thumbnail: null, type: 'veg', rating: 4.5, totalReviews: 67, isNew: false, isBestseller: false, flavour: 'pineapple', preparationTime: 45 },
  { _id: 'm8', name: 'Vanilla Royal Cake', price: 649, offerPrice: 549, thumbnail: null, type: 'veg', rating: 4.7, totalReviews: 142, isNew: false, isBestseller: false, flavour: 'vanilla', preparationTime: 60 },
];

const TESTIMONIALS = [
  { name: 'Priya Sharma', location: 'Chennai', comment: 'Ordered the chocolate truffle for my daughter\'s birthday. It was absolutely divine! Delivered on time and the taste was outstanding.' },
  { name: 'Rajesh Kumar', location: 'Bangalore', comment: 'Best wedding cake I\'ve ever tasted! The custom design was exactly what we wanted. MA Cake team is super professional.' },
  { name: 'Ananya Patel', location: 'Mumbai', comment: 'The red velvet cake melts in your mouth. I\'ve been ordering from MA Cake for every occasion and they never disappoint!' },
];
