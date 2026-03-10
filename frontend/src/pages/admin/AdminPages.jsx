import { useState, useEffect } from 'react';
import { ShoppingBag, BarChart3, Package, Warehouse, Users, Truck, Bot, Plus, Search, AlertTriangle, Edit2, Trash2, RefreshCw, CheckCircle } from 'lucide-react';
import { aiAPI, inventoryAPI, productAPI } from '../../services/api';
import toast from 'react-hot-toast';

// ─────────────────────────────────────────────
// Super Admin Orders
// ─────────────────────────────────────────────
export function SuperAdminOrders() {
  const ORDERS = [
    { id: 'MA00021', branch: 'Chennai', customer: 'Ramesh K', cake: 'Chocolate Truffle', amount: 799, status: 'preparing' },
    { id: 'MA00022', branch: 'Bangalore', customer: 'Priya S', cake: 'Strawberry Dream', amount: 649, status: 'pending' },
    { id: 'MA00023', branch: 'Mumbai', customer: 'Ananya P', cake: 'Red Velvet', amount: 849, status: 'delivered' },
    { id: 'MA00024', branch: 'Chennai', customer: 'Karthik M', cake: 'Black Forest', amount: 899, status: 'cancelled' },
    { id: 'MA00025', branch: 'Bangalore', customer: 'Divya R', cake: 'Mango Passion', amount: 599, status: 'ready' },
  ];
  const STATUS_STYLE = {
    pending: 'bg-yellow-100 text-yellow-700',
    preparing: 'bg-orange-100 text-orange-700',
    ready: 'bg-purple-100 text-purple-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-600',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-gray-900">All Orders</h1>
        <div className="flex gap-2">
          {['All', 'Pending', 'Preparing', 'Delivered'].map(f => (
            <button key={f} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${f === 'All' ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-rose-50 hover:text-rose-600'}`}>{f}</button>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {['Order ID', 'Branch', 'Customer', 'Cake', 'Amount', 'Status'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {ORDERS.map(o => (
              <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4 font-semibold text-sm text-rose-600">#{o.id}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{o.branch}</td>
                <td className="px-5 py-4 text-sm text-gray-700">{o.customer}</td>
                <td className="px-5 py-4 text-sm text-gray-700 flex items-center gap-2"><span>🎂</span>{o.cake}</td>
                <td className="px-5 py-4 font-semibold text-sm text-gray-900">₹{o.amount}</td>
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLE[o.status] || 'bg-gray-100 text-gray-600'}`}>
                    {o.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Super Admin Analytics
// ─────────────────────────────────────────────
export function SuperAdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const { data } = await aiAPI.analytics('all', 30);
      setAnalytics(data);
    } catch {
      setAnalytics({ 
        aiInsights: 'Analytics Summary:\n\n📈 Revenue Growth: +22% this month\n🎂 Popular Items: Chocolate Truffle, Red Velvet\n⏰ Peak Hours: 6-8 PM weekdays\n💡 Recommendation: Focus marketing on weekend mornings\n\n(Start Ollama for AI-powered insights)', 
        stats: { topProducts: [{ name: 'Chocolate Truffle', count: 45 }, { name: 'Red Velvet', count: 32 }] }
      });
    }
    setLoading(false);
  };

  const METRICS = [
    { label: 'Revenue (Month)', value: '₹4.2L', delta: '+22%', color: 'from-emerald-400 to-emerald-600' },
    { label: 'Total Orders', value: '1,284', delta: '+8%', color: 'from-rose-400 to-rose-600' },
    { label: 'Avg Order Value', value: '₹327', delta: '+5%', color: 'from-blue-400 to-blue-600' },
    { label: 'Active Customers', value: '3,540', delta: '+15%', color: 'from-purple-400 to-purple-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-gray-900">Analytics & AI Insights</h1>
        <button onClick={loadAnalytics} disabled={loading}
          className="btn-primary flex items-center gap-2 text-sm">
          {loading
            ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Analyzing...</>
            : <><Bot size={16} /> Get AI Insights</>}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {METRICS.map(m => (
          <div key={m.label} className={`bg-gradient-to-br ${m.color} rounded-2xl p-5 text-white`}>
            <p className="text-white/70 text-xs font-semibold mb-2">{m.label}</p>
            <p className="text-2xl font-display font-bold">{m.value}</p>
            <p className="text-white/80 text-xs mt-1">↑ {m.delta} this month</p>
          </div>
        ))}
      </div>

      {analytics ? (
        <div className="bg-white rounded-2xl shadow-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
              <Bot size={20} className="text-rose-500" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Ollama AI Business Analysis</h3>
              <p className="text-gray-400 text-xs">Powered by RAG + llama3.2</p>
            </div>
          </div>
          <div className="bg-rose-50 rounded-xl p-5 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap font-body">
            {analytics.aiInsights}
          </div>
          {analytics.stats?.topProducts?.length > 0 && (
            <div className="mt-4">
              <h4 className="font-semibold text-gray-900 text-sm mb-3">Top Products</h4>
              <div className="space-y-2">
                {analytics.stats.topProducts.map((p, i) => (
                  <div key={p.name} className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-rose-100 text-rose-600 rounded-full text-xs font-bold flex items-center justify-center">{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-800">{p.name}</span>
                        <span className="text-gray-500">{p.count} orders</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-rose-400 rounded-full" style={{ width: `${(p.count / analytics.stats.topProducts[0].count) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-card p-12 text-center text-gray-400">
          <Bot size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-gray-600">Click "Get AI Insights" to analyze performance</p>
          <p className="text-sm mt-1">Requires Ollama running with llama3.2 model</p>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Branch Products
// ─────────────────────────────────────────────
export function BranchProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', offerPrice: '', category: '675a1234567890abcdef1234', type: 'veg', images: [] });
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      console.log('Fetching products...');
      const response = await productAPI.getAll();
      console.log('Products response:', JSON.stringify(response.data, null, 2));
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      console.error('Error response:', error.response?.data);
    }
    setLoading(false);
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        offerPrice: formData.offerPrice ? Number(formData.offerPrice) : null,
        category: formData.category,
        type: formData.type,
        flavour: 'other',
        weight: '500g',
        images: [] // Remove file upload for now
      };
      const response = await productAPI.create(payload);
      toast.success('Product added successfully!');
      setProducts([...products, response.data.product]);
      setShowAdd(false);
      setFormData({ name: '', description: '', price: '', offerPrice: '', category: '675a1234567890abcdef1234', type: 'veg', images: [] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add product');
    }
  };

  const handleUpdate = async () => {
    try {
      const payload = {
        name: editingProduct.name,
        description: editingProduct.description,
        price: Number(editingProduct.price),
        offerPrice: editingProduct.offerPrice ? Number(editingProduct.offerPrice) : null,
      };
      const response = await productAPI.update(editingProduct._id, payload);
      toast.success('Product updated successfully!');
      setProducts(products.map(p => p._id === editingProduct._id ? response.data.product : p));
      setEditingProduct(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update product');
    }
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-gray-900">Product Catalog</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary flex items-center gap-2"><Plus size={18} /> Add Cake</button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl shadow-card p-6 border-2 border-rose-100 animate-fade-in">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Plus size={18} className="text-rose-500" /> Add New Product</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Product Name</label>
              <input 
                type="text" 
                placeholder="Chocolate Truffle Cake" 
                className="input-field"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <input 
                type="text" 
                placeholder="Rich chocolate cake" 
                className="input-field"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Price</label>
              <input 
                type="number" 
                placeholder="799" 
                className="input-field"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Offer Price</label>
              <input 
                type="number" 
                placeholder="649" 
                className="input-field"
                value={formData.offerPrice}
                onChange={(e) => setFormData({...formData, offerPrice: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
              <select className="input-field" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                <option value="675a1234567890abcdef1234">Birthday Cakes</option>
                <option value="675a1234567890abcdef1235">Wedding Cakes</option>
                <option value="675a1234567890abcdef1236">Designer Cakes</option>
                <option value="675a1234567890abcdef1237">Cupcakes</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
              <select className="input-field" value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                <option value="veg">Veg</option>
                <option value="non_veg">Non-Veg</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Image</label>
              <input 
                type="file" 
                className="input-field"
                onChange={(e) => setFormData({...formData, imageFile: e.target.files[0]})}
              />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button className="btn-primary" onClick={handleSubmit}>Add Product</button>
            <button className="btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search cakes..."
            className="input-field pl-10 py-2.5 text-sm" />
        </div>
        {['All', 'Veg', 'Non-Veg', 'Available', 'Unavailable'].map(f => (
          <button key={f} className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${f === 'All' ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-rose-50 hover:text-rose-600'}`}>{f}</button>
        ))}
      </div>

      {editingProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-card p-6 w-full max-w-md animate-fade-in">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Edit2 size={18} className="text-rose-500" /> Edit Product</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Name</label>
                <input 
                  type="text" 
                  placeholder="Chocolate Truffle Cake" 
                  className="input-field"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <input 
                  type="text" 
                  placeholder="Rich chocolate cake" 
                  className="input-field"
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Price</label>
                <input 
                  type="number" 
                  placeholder="799" 
                  className="input-field"
                  value={editingProduct.price}
                  onChange={(e) => setEditingProduct({...editingProduct, price: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Offer Price</label>
                <input 
                  type="number" 
                  placeholder="649" 
                  className="input-field"
                  value={editingProduct.offerPrice}
                  onChange={(e) => setEditingProduct({...editingProduct, offerPrice: e.target.value})}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button className="btn-primary" onClick={handleUpdate}>Update Product</button>
              <button className="btn-secondary" onClick={() => setEditingProduct(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {['Product', 'Category', 'Price', 'Type', 'Status', 'Rating', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <tr key={i}>
                  <td className="px-5 py-4"><div className="skeleton h-12 w-full rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-20 rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-16 rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-12 rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-16 rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-12 rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-16 rounded" /></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-5 py-12 text-center text-gray-500">
                  {products.length === 0 ? 'No products added yet. Add your first product!' : 'No products match your search.'}
                </td>
              </tr>
            ) : (
              filtered.map(p => (
                <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center overflow-hidden">
                        {p.images && p.images[0] ? (
                          <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400 text-xs">No Image</div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.flavour}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{p.category?.name || p.category}</td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-sm text-gray-900">₹{p.offerPrice || p.price}</p>
                    {p.offerPrice && <p className="text-xs text-gray-400 line-through">₹{p.price}</p>}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${p.type === 'veg' ? 'border-green-500 text-green-700 bg-green-50' : 'border-red-500 text-red-600 bg-red-50'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${p.type === 'veg' ? 'bg-green-500' : 'bg-red-500'}`} />
                      {p.type === 'veg' ? 'Veg' : 'Non-Veg'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${p.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.isAvailable ? '● Available' : '○ Unavailable'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1 text-sm">
                      <span className="text-yellow-400">★</span>
                      <span className="font-semibold text-gray-900">{p.rating || 0}</span>
                      <span className="text-gray-400 text-xs">({p.totalReviews || 0})</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setEditingProduct(p)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"><Edit2 size={14} /></button>
                      <button onClick={() => handleDelete(p._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}}
          </tbody>
        </table>
      </div>
    </div>
  );
}


const handleDelete = async (id) => {
  if (window.confirm('Are you sure you want to delete this product?')) {
    try {
      await productAPI.delete(id);
      toast.success('Product deleted successfully');
      setProducts(products.filter(p => p._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete product');
    }
  }
};

// ─────────────────────────────────────────────
// Branch Orders
// ─────────────────────────────────────────────
export function BranchOrders() {
  const [filter, setFilter] = useState('All');
  const ORDERS = [
    { id: 'MA00021', customer: 'Ramesh Kumar', phone: '9876543210', cake: 'Chocolate Truffle', amount: 799, status: 'preparing', time: '10 min ago', baker: 'Ravi' },
    { id: 'MA00022', customer: 'Priya Sharma', phone: '9876543211', cake: 'Strawberry Dream', amount: 649, status: 'pending', time: '25 min ago', baker: null },
    { id: 'MA00023', customer: 'Ananya Patel', phone: '9876543212', cake: 'Red Velvet', amount: 849, status: 'ready', time: '45 min ago', baker: 'Suresh' },
    { id: 'MA00024', customer: 'Karthik M', phone: '9876543213', cake: 'Black Forest', amount: 899, status: 'delivered', time: '1 hr ago', baker: 'Ravi' },
    { id: 'MA00025', customer: 'Divya R', phone: '9876543214', cake: 'Mango Passion', amount: 599, status: 'confirmed', time: '2 hr ago', baker: null },
  ];
  const STATUS_STYLE = {
    pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700',
    preparing: 'bg-orange-100 text-orange-700', ready: 'bg-purple-100 text-purple-700',
    out_for_delivery: 'bg-indigo-100 text-indigo-700', delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-600',
  };
  const STATUSES = ['All', 'Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];
  const filtered = filter === 'All' ? ORDERS : ORDERS.filter(o => o.status === filter.toLowerCase());

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-gray-900">Order Management</h1>
      <div className="flex gap-2 flex-wrap">
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${filter === s ? 'bg-rose-500 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-rose-50 hover:text-rose-600'}`}>{s}</button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map(o => (
          <div key={o.id} className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🎂</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <span className="font-bold text-gray-900 text-sm">#{o.id}</span>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLE[o.status] || 'bg-gray-100 text-gray-600'}`}>{o.status}</span>
                  <span className="text-xs text-gray-400">{o.time}</span>
                </div>
                <p className="text-sm text-gray-700 font-medium">{o.cake}</p>
                <p className="text-xs text-gray-400">{o.customer} • {o.phone}</p>
              </div>
              <div className="text-right">
                <p className="font-display font-bold text-gray-900">₹{o.amount}</p>
                {o.baker && <p className="text-xs text-gray-400 mt-0.5">Baker: {o.baker}</p>}
              </div>
              <div className="flex gap-2">
                <select className="text-xs border border-gray-200 rounded-xl px-3 py-2 focus:border-rose-400 outline-none bg-white">
                  {['pending','confirmed','preparing','ready','out_for_delivery','delivered'].map(s => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Branch Inventory
// ─────────────────────────────────────────────
export function BranchInventory() {
  const [inventory, setInventory] = useState([]);
  const [aiAlerts, setAiAlerts] = useState(null);
  const [loading, setLoading] = useState(false);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({ itemName: '', currentQuantity: '', minQuantity: '', unitPrice: '', unit: 'kg', category: 'ingredients' });

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await inventoryAPI.getAll();
      setInventory(response.data.items || []);
    } catch (error) {
      console.error('Failed to fetch inventory:', error);
      setInventory(ITEMS); // Fallback to mock data
    }
    setInventoryLoading(false);
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        itemName: formData.itemName,
        currentQuantity: Number(formData.currentQuantity),
        minQuantity: Number(formData.minQuantity),
        unitPrice: Number(formData.unitPrice),
        unit: formData.unit,
        category: formData.category
      };
      const response = await inventoryAPI.create(payload);
      toast.success('Inventory item added successfully!');
      setInventory([...inventory, response.data.item]);
      setShowAdd(false);
      setFormData({ itemName: '', currentQuantity: '', minQuantity: '', unitPrice: '', unit: 'kg', category: 'ingredients' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add inventory item');
    }
  };
  const ITEMS = [
    { _id: 'i1', itemName: 'Chocolate Cream', currentQuantity: 12, unit: 'kg', minQuantity: 5, status: 'available' },
    { _id: 'i2', itemName: 'Vanilla Essence', currentQuantity: 2, unit: 'bottles', minQuantity: 3, status: 'low_stock' },
    { _id: 'i3', itemName: 'Butter', currentQuantity: 10, unit: 'kg', minQuantity: 5, status: 'available' },
    { _id: 'i4', itemName: 'Sugar', currentQuantity: 0, unit: 'kg', minQuantity: 10, status: 'out_of_stock' },
    { _id: 'i5', itemName: 'Eggs', currentQuantity: 48, unit: 'pieces', minQuantity: 24, status: 'available' },
    { _id: 'i6', itemName: 'Strawberry Pulp', currentQuantity: 3, unit: 'kg', minQuantity: 5, status: 'low_stock' },
  ];

  const STATUS = {
    available: { label: 'Available', class: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
    low_stock: { label: 'Low Stock', class: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    out_of_stock: { label: 'Out of Stock', class: 'bg-red-100 text-red-600', dot: 'bg-red-500' },
  };

  const getAlerts = async () => {
    setLoading(true);
    try {
      const { data } = await aiAPI.inventoryAlerts('demo');
      setAiAlerts(data.aiAnalysis);
    } catch {
      setAiAlerts('📊 Inventory Analysis:\n\n🔴 Critical: Sugar (0 kg) - Reorder 25kg immediately\n🟡 Low Stock: Vanilla Essence (2 bottles) - Reorder 10 bottles\n🟡 Low Stock: Strawberry Pulp (3 kg) - Reorder 8kg\n\n💡 Tip: Weekend demand is 40% higher - stock accordingly\n\n(Start Ollama for AI-powered recommendations)');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-gray-900">Inventory Management</h1>
        <div className="flex gap-3">
          <button onClick={getAlerts} disabled={loading}
            className="flex items-center gap-2 bg-rose-50 text-rose-600 hover:bg-rose-100 font-semibold px-4 py-2 rounded-xl text-sm transition-colors border border-rose-200">
            {loading ? <div className="w-4 h-4 border-2 border-rose-400 border-t-rose-600 rounded-full animate-spin" /> : <Bot size={16} />}
            AI Alerts
          </button>
          <button onClick={() => setShowAdd(!showAdd)} className="btn-primary flex items-center gap-2 text-sm"><Plus size={16} /> Add Item</button>
        </div>
      </div>

      {aiAlerts && (
        <div className="bg-gradient-to-r from-amber-50 to-rose-50 rounded-2xl p-5 border border-amber-200">
          <div className="flex items-center gap-2 mb-3">
            <Bot size={18} className="text-rose-500" />
            <h3 className="font-semibold text-gray-900 text-sm">AI Inventory Analysis</h3>
          </div>
          <pre className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed font-body">{aiAlerts}</pre>
        </div>
      )}

      {showAdd && (
        <div className="bg-white rounded-2xl shadow-card p-6 border-2 border-rose-100 animate-fade-in">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Plus size={18} className="text-rose-500" /> Add New Inventory Item</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Item Name</label>
              <input 
                type="text" 
                placeholder="Chocolate Cream" 
                className="input-field"
                value={formData.itemName}
                onChange={(e) => setFormData({...formData, itemName: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Current Quantity</label>
              <input 
                type="number" 
                placeholder="50" 
                className="input-field"
                value={formData.currentQuantity}
                onChange={(e) => setFormData({...formData, currentQuantity: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Minimum Quantity</label>
              <input 
                type="number" 
                placeholder="10" 
                className="input-field"
                value={formData.minQuantity}
                onChange={(e) => setFormData({...formData, minQuantity: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Unit Price</label>
              <input 
                type="number" 
                placeholder="40" 
                className="input-field"
                value={formData.unitPrice}
                onChange={(e) => setFormData({...formData, unitPrice: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Unit</label>
              <select className="input-field" value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})}>
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="litre">litre</option>
                <option value="ml">ml</option>
                <option value="pieces">pieces</option>
                <option value="bottles">bottles</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
              <select className="input-field" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                <option value="ingredients">Ingredients</option>
                <option value="packaging">Packaging</option>
                <option value="equipment">Equipment</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button className="btn-primary" onClick={handleSubmit}>Add Item</button>
            <button className="btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-2">
        {[
          { label: 'Available', count: inventory.filter(i => i.status === 'available').length, color: 'bg-green-50 text-green-700 border-green-200' },
          { label: 'Low Stock', count: inventory.filter(i => i.status === 'low_stock').length, color: 'bg-amber-50 text-amber-700 border-amber-200' },
          { label: 'Out of Stock', count: inventory.filter(i => i.status === 'out_of_stock').length, color: 'bg-red-50 text-red-600 border-red-200' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl p-4 border text-center ${s.color}`}>
            <p className="text-2xl font-display font-bold">{s.count}</p>
            <p className="text-xs font-semibold mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {['Item', 'Quantity', 'Min Required', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {inventoryLoading ? (
              [...Array(3)].map((_, i) => (
                <tr key={i}>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-32 rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-20 rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-16 rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-20 rounded" /></td>
                  <td className="px-5 py-4"><div className="skeleton h-4 w-24 rounded" /></td>
                </tr>
              ))
            ) : inventory.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-5 py-12 text-center text-gray-500">
                  No inventory items added yet. Add your first item!
                </td>
              </tr>
            ) : (
              inventory.map(item => {
                const s = STATUS[item.status] || STATUS.available;
                return (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 font-semibold text-sm text-gray-900">{item.itemName}</td>
                    <td className="px-5 py-4 text-sm text-gray-700">
                      {item.currentQuantity} <span className="text-gray-400">{item.unit}</span>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">{item.minQuantity} {item.unit}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${s.class}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{s.label}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button className="flex items-center gap-1 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg font-medium transition-colors">
                          <RefreshCw size={12} /> Restock
                        </button>
                        <button className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"><Edit2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Branch Employees
// ─────────────────────────────────────────────
export function BranchEmployees() {
  const [showAdd, setShowAdd] = useState(false);
  const EMPLOYEES = [
    { _id: 'e1', name: 'Ravi Kumar', role: 'baker', phone: '9876543210', isActive: true, avatar: 'R' },
    { _id: 'e2', name: 'Meena S', role: 'counter_staff', phone: '9876543211', isActive: true, avatar: 'M' },
    { _id: 'e3', name: 'Suresh P', role: 'baker', phone: '9876543212', isActive: true, avatar: 'S' },
    { _id: 'e4', name: 'Anbu K', role: 'packaging_staff', phone: '9876543213', isActive: false, avatar: 'A' },
    { _id: 'e5', name: 'Deepa M', role: 'delivery', phone: '9876543214', isActive: true, avatar: 'D' },
  ];
  const ROLE_LABELS = {
    baker: { label: 'Baker', color: 'bg-amber-100 text-amber-700', icon: '👨‍🍳' },
    counter_staff: { label: 'Counter Staff', color: 'bg-blue-100 text-blue-700', icon: '🧑‍💼' },
    packaging_staff: { label: 'Packaging', color: 'bg-purple-100 text-purple-700', icon: '📦' },
    delivery: { label: 'Delivery', color: 'bg-rose-100 text-rose-700', icon: '🚚' },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-gray-900">Employee Management</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary flex items-center gap-2"><Plus size={18} /> Add Employee</button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl shadow-card p-6 border-2 border-rose-100 animate-fade-in">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Plus size={18} className="text-rose-500" /> Add New Employee</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: 'Full Name', placeholder: 'Ravi Kumar' },
              { label: 'Email', placeholder: 'ravi@macake.com', type: 'email' },
              { label: 'Phone', placeholder: '+91 98765 43210', type: 'tel' },
              { label: 'Password', placeholder: '••••••••', type: 'password' },
            ].map(f => (
              <div key={f.label}>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{f.label}</label>
                <input type={f.type || 'text'} placeholder={f.placeholder} className="input-field" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
              <select className="input-field">
                {Object.entries(ROLE_LABELS).map(([val, cfg]) => (
                  <option key={val} value={val}>{cfg.icon} {cfg.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button className="btn-primary" onClick={() => { toast.success('Employee added!'); setShowAdd(false); }}>Add Employee</button>
            <button className="btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {EMPLOYEES.map(emp => {
          const roleInfo = ROLE_LABELS[emp.role] || { label: emp.role, color: 'bg-gray-100 text-gray-600', icon: '👤' };
          return (
            <div key={emp._id} className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-rose-400 to-rose-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                  {emp.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{emp.name}</p>
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${roleInfo.color}`}>
                    {roleInfo.icon} {roleInfo.label}
                  </span>
                </div>
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${emp.isActive ? 'bg-green-400' : 'bg-gray-300'}`} />
              </div>
              <p className="text-sm text-gray-500">{emp.phone}</p>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                <span className={`text-xs font-medium ${emp.isActive ? 'text-green-600' : 'text-gray-400'}`}>
                  {emp.isActive ? '● Active' : '○ Inactive'}
                </span>
                <div className="flex gap-1">
                  <button className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"><Edit2 size={14} /></button>
                  <button className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Employee Dashboard
// ─────────────────────────────────────────────
export function EmployeeDashboard() {
  const TASKS = [
    { id: 'T001', cake: 'Chocolate Truffle', order: 'MA00021', customer: 'Ramesh K', dueIn: '2 hrs', priority: 'high' },
    { id: 'T002', cake: 'Strawberry Dream', order: 'MA00022', customer: 'Priya S', dueIn: '3 hrs', priority: 'medium' },
    { id: 'T003', cake: 'Red Velvet Cake', order: 'MA00023', customer: 'Ananya P', dueIn: '4 hrs', priority: 'low' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">My Task Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Your assigned cakes for today</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending Tasks', value: 3, color: 'bg-amber-500' },
          { label: 'In Progress', value: 1, color: 'bg-blue-500' },
          { label: 'Completed Today', value: 7, color: 'bg-green-500' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-5 shadow-card text-center">
            <div className={`w-10 h-10 ${s.color} rounded-xl mx-auto mb-3 flex items-center justify-center`}>
              <CheckCircle size={20} className="text-white" />
            </div>
            <p className="text-2xl font-display font-bold text-gray-900">{s.value}</p>
            <p className="text-gray-500 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Assigned Preparation Tasks</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {TASKS.map(task => (
            <div key={task.id} className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-2xl">🎂</div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 text-sm">{task.cake}</p>
                <p className="text-xs text-gray-500">Order #{task.order} • {task.customer}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-sm text-gray-700 mb-1">
                  <CheckCircle size={14} className="text-gray-400" />
                  <span>Due in {task.dueIn}</span>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  task.priority === 'high' ? 'bg-red-100 text-red-600' :
                  task.priority === 'medium' ? 'bg-amber-100 text-amber-700' :
                  'bg-gray-100 text-gray-600'}`}>
                  {task.priority}
                </span>
              </div>
              <button className="px-3 py-2 bg-rose-500 text-white rounded-xl text-xs font-semibold hover:bg-rose-600 transition-colors">
                Start
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Delivery Dashboard
// ─────────────────────────────────────────────
export function DeliveryDashboard() {
  const DELIVERIES = [
    { id: 'MA00021', customer: 'Ramesh Kumar', address: '14/2, Anna Nagar, Chennai', phone: '9876543210', status: 'pick_up', amount: 799, cake: 'Chocolate Truffle' },
    { id: 'MA00022', customer: 'Priya Sharma', address: '22, T Nagar, Chennai', phone: '9876543211', status: 'on_the_way', amount: 649, cake: 'Strawberry Dream' },
    { id: 'MA00023', customer: 'Karthik M', address: '5, Adyar, Chennai', phone: '9876543212', status: 'delivered', amount: 899, cake: 'Black Forest' },
  ];
  const STATUS = {
    pick_up: { label: 'Pick Up', class: 'bg-yellow-100 text-yellow-700', next: 'on_the_way', action: 'Mark Picked' },
    on_the_way: { label: 'On the Way', class: 'bg-blue-100 text-blue-700', next: 'delivered', action: 'Mark Delivered' },
    delivered: { label: 'Delivered', class: 'bg-green-100 text-green-700', next: null, action: null },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Delivery Dashboard</h1>
          <p className="text-gray-500 text-sm">Today's deliveries</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse" />
          <span className="text-sm font-semibold text-green-600">Online</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending', value: 1, color: 'bg-yellow-500' },
          { label: 'In Progress', value: 1, color: 'bg-blue-500' },
          { label: 'Delivered Today', value: 1, color: 'bg-green-500' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-4 shadow-card text-center">
            <div className={`w-9 h-9 ${s.color} rounded-xl mx-auto mb-2 flex items-center justify-center`}>
              <Truck size={18} className="text-white" />
            </div>
            <p className="text-xl font-display font-bold text-gray-900">{s.value}</p>
            <p className="text-gray-500 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {DELIVERIES.map(d => {
          const s = STATUS[d.status];
          return (
            <div key={d.id} className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🎂</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-gray-900 text-sm">#{d.id}</span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.class}`}>{s.label}</span>
                  </div>
                  <p className="text-sm font-medium text-gray-800">{d.cake}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{d.customer} • {d.phone}</p>
                  <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                    <span>📍</span> {d.address}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-display font-bold text-gray-900">₹{d.amount}</p>
                  {s.action && (
                    <button className="mt-2 px-3 py-1.5 bg-rose-500 text-white rounded-xl text-xs font-semibold hover:bg-rose-600 transition-colors whitespace-nowrap">
                      {s.action}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Mock data
// ─────────────────────────────────────────────
