import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, Search, MapPin, ChefHat, LogOut, Package } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useCartStore from '../../store/cartStore';
import AIChatWidget from '../customer/AIChatWidget';
import AISmartNotifications from '../customer/AISmartNotifications';

export default function CustomerLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { user, token, logout } = useAuthStore();
  const { getItemCount } = useCartStore();
  const navigate = useNavigate();
  const location = useLocation();
  const itemCount = getItemCount();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'All Cakes' },
    { to: '/products?category=birthday', label: 'Birthday' },
    { to: '/products?category=wedding', label: 'Wedding' },
    { to: '/products?category=designer', label: 'Designer' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-rose-600 to-rose-500 text-white text-center py-2 text-sm font-medium tracking-wide">
        🎂 Free delivery on orders above ₹500 | Use code <span className="font-bold">FIRSTCAKE</span> for 20% off!
      </div>

      {/* Navbar */}
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-rose-700 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <ChefHat size={22} className="text-white" />
              </div>
              <div>
                <span className="font-display text-xl font-bold text-gray-900">MA</span>
                <span className="font-display text-xl font-light text-rose-500"> Cake</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === link.to && !location.search
                      ? 'text-rose-600 bg-rose-50'
                      : 'text-gray-600 hover:text-rose-600 hover:bg-rose-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Search */}
              <button
                onClick={() => navigate('/products')}
                className="p-2 rounded-xl text-gray-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
              >
                <Search size={20} />
              </button>

              {/* Cart */}
              <Link to="/cart" className="relative p-2 rounded-xl text-gray-500 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                <ShoppingCart size={20} />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-bounce-in">
                    {itemCount}
                  </span>
                )}
              </Link>

              <AISmartNotifications />

              {/* User Menu */}
              {token ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-rose-400 to-rose-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-gray-700">{user?.name?.split(' ')[0]}</span>
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-12 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fade-in">
                      <div className="p-3 border-b border-gray-100">
                        <p className="font-semibold text-gray-900 text-sm">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                      </div>
                      <div className="py-1">
                        <Link to="/account" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                          <User size={16} /> My Account
                        </Link>
                        <Link to="/orders" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                          <Package size={16} /> My Orders
                        </Link>
                        <button onClick={() => { logout(); setIsUserMenuOpen(false); navigate('/'); }}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full transition-colors">
                          <LogOut size={16} /> Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="btn-primary text-sm py-2 px-4">
                  Sign In
                </Link>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 rounded-xl text-gray-500 hover:bg-rose-50 transition-colors"
              >
                {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1 animate-slide-up">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className="block px-4 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-950 text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-rose-500 rounded-xl flex items-center justify-center">
                  <ChefHat size={22} className="text-white" />
                </div>
                <span className="font-display text-xl font-bold">MA Cake</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Artisan cakes crafted with love. Fresh ingredients, stunning designs, delivered to your door.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-rose-400">Quick Links</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                {['All Cakes', 'Birthday Cakes', 'Wedding Cakes', 'Custom Orders'].map(l => (
                  <li key={l}><a href="#" className="hover:text-rose-400 transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-rose-400">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                {['Track Order', 'Return Policy', 'FAQs', 'Contact Us'].map(l => (
                  <li key={l}><a href="#" className="hover:text-rose-400 transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-rose-400">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2"><MapPin size={14} /> Chennai, Tamil Nadu</li>
                <li>📞 +91 98765 43210</li>
                <li>✉️ hello@macake.in</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">© 2024 MA Cake Platform. All rights reserved.</p>
            <p className="text-sm text-gray-500">Powered by <span className="text-rose-400">AI & MERN Stack</span></p>
          </div>
        </div>
      </footer>

      {/* AI Chat Widget */}
      <AIChatWidget />

      {/* Overlay for user menu */}
      {isUserMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)} />
      )}
    </div>
  );
}
