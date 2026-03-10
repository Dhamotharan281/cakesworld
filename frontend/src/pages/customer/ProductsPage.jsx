import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import { productAPI, categoryAPI } from '../../services/api';
import ProductCard from '../../components/customer/ProductCard';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState({ type: '', category: '' });
  const [searchParams] = useSearchParams();

  useEffect(() => {
    categoryAPI.getAll().then(({ data }) => setCategories(data.categories || [])).catch(() => {});
    fetchProducts();
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      console.log('Fetching products for customer...');
      const params = { limit: 24 };
      if (searchParams.get('category')) params.category = searchParams.get('category');
      const { data } = await productAPI.getAll(params);
      console.log('Customer products response:', JSON.stringify(data, null, 2));
      setProducts(data.products || []);
    } catch (error) {
      console.error('Customer products fetch error:', error);
      setProducts([]);
    }
    setLoading(false);
  };

  const MOCK_PRODUCTS = [
    { _id: 'm1', name: 'Chocolate Truffle Cake', price: 799, offerPrice: 649, type: 'veg', rating: 4.9, totalReviews: 284, isNew: false, isBestseller: true, flavour: 'chocolate', preparationTime: 60 },
    { _id: 'm2', name: 'Strawberry Cream Cake', price: 699, type: 'veg', rating: 4.7, totalReviews: 156, isNew: true, isBestseller: false, flavour: 'strawberry', preparationTime: 45 },
    { _id: 'm3', name: 'Red Velvet Delight', price: 849, offerPrice: 749, type: 'veg', rating: 4.8, totalReviews: 203, isNew: false, isBestseller: true, flavour: 'red_velvet', preparationTime: 90 },
    { _id: 'm4', name: 'Mango Passion Cake', price: 599, type: 'veg', rating: 4.6, totalReviews: 98, isNew: true, isBestseller: false, flavour: 'mango', preparationTime: 45 },
    { _id: 'm5', name: 'Butterscotch Dream', price: 729, offerPrice: 599, type: 'veg', rating: 4.8, totalReviews: 177, flavour: 'butterscotch', preparationTime: 60 },
    { _id: 'm6', name: 'Black Forest Cake', price: 899, offerPrice: 799, type: 'non_veg', rating: 4.9, totalReviews: 321, isBestseller: true, flavour: 'chocolate', preparationTime: 120 },
    { _id: 'm7', name: 'Pineapple Delight', price: 549, type: 'veg', rating: 4.5, totalReviews: 67, flavour: 'pineapple', preparationTime: 45 },
    { _id: 'm8', name: 'Vanilla Royal Cake', price: 649, offerPrice: 549, type: 'veg', rating: 4.7, totalReviews: 142, flavour: 'vanilla', preparationTime: 60 },
    { _id: 'm9', name: 'Blueberry Cheesecake', price: 899, type: 'veg', rating: 4.8, totalReviews: 112, isNew: true, flavour: 'mixed', preparationTime: 120 },
    { _id: 'm10', name: 'Caramel Crunch Cake', price: 769, offerPrice: 649, type: 'veg', rating: 4.6, totalReviews: 88, flavour: 'butterscotch', preparationTime: 75 },
    { _id: 'm11', name: 'Tiramisu Cake', price: 999, type: 'non_veg', rating: 4.9, totalReviews: 205, isBestseller: true, flavour: 'other', preparationTime: 150 },
    { _id: 'm12', name: 'Rainbow Funfetti Cake', price: 749, type: 'veg', rating: 4.7, totalReviews: 94, isNew: true, flavour: 'vanilla', preparationTime: 90 },
  ];

  const displayed = products.filter(p => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
    const matchType = !filter.type || p.type === filter.type;
    return matchSearch && matchType;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="section-title mb-2">All Cakes</h1>
        <p className="text-gray-500">Handcrafted with love, delivered fresh</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <div className="relative flex-1 max-w-sm">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search cakes..." className="input-field pl-11" />
        </div>
        <div className="flex gap-2">
          {[{ label: 'All', value: '' }, { label: '🟢 Veg', value: 'veg' }, { label: '🔴 Non-Veg', value: 'non_veg' }].map(f => (
            <button key={f.value} onClick={() => setFilter(prev => ({ ...prev, type: f.value }))}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                filter.type === f.value ? 'bg-rose-500 text-white shadow-md' : 'bg-white border border-gray-200 text-gray-600 hover:border-rose-300 hover:text-rose-600'
              }`}>{f.label}</button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden">
              <div className="skeleton h-52 w-full" />
              <div className="p-4 space-y-2 bg-white">
                <div className="skeleton h-5 w-3/4 rounded" />
                <div className="skeleton h-4 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <p className="text-gray-400 text-sm mb-4">{displayed.length} cakes found</p>
          {displayed.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No products available yet.</p>
              <p className="text-gray-400 text-sm">Products need to be added by branch admins first.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayed.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
