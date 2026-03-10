import { useState } from 'react';
import { Search, Filter, Plus, Minus, Trash2, AlertTriangle, Package } from 'lucide-react';
import { products } from '../../data/billingMockData';

export default function ProductSelection() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);

  const categories = ['all', 'Cakes', 'Sweets', 'Snacks', 'Beverages'];

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToBill = (product, variant) => {
    const itemId = `${product.id}-${variant.size}`;
    const existingItem = selectedItems.find(item => item.id === itemId);
    
    if (existingItem) {
      setSelectedItems(prev => prev.map(item =>
        item.id === itemId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setSelectedItems(prev => [...prev, {
        id: itemId,
        productId: product.id,
        name: product.name,
        variant: variant.size,
        price: variant.price,
        quantity: 1,
        stock: variant.stock,
        gst: product.gst,
        sku: product.sku
      }]);
    }
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(itemId);
      return;
    }
    
    setSelectedItems(prev => prev.map(item =>
      item.id === itemId
        ? { ...item, quantity: Math.min(newQuantity, item.stock) }
        : item
    ));
  };

  const removeItem = (itemId) => {
    setSelectedItems(prev => prev.filter(item => item.id !== itemId));
  };

  const getTotalAmount = () => {
    return selectedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const ProductCard = ({ product }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{product.name}</h3>
          <p className="text-sm text-gray-500">SKU: {product.sku}</p>
          <p className="text-xs text-gray-400">GST: {product.gst}%</p>
        </div>
        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
          {product.category}
        </span>
      </div>
      
      <div className="space-y-2">
        {product.variants.map((variant, index) => (
          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900">{variant.size}</span>
                <span className="text-sm font-semibold text-green-600">₹{variant.price}</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs ${variant.stock > 10 ? 'text-green-600' : variant.stock > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                  Stock: {variant.stock}
                </span>
                {variant.stock <= 5 && variant.stock > 0 && (
                  <AlertTriangle size={12} className="text-yellow-500" />
                )}
              </div>
            </div>
            <button
              onClick={() => addToBill(product, variant)}
              disabled={variant.stock === 0}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                variant.stock === 0
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-rose-500 text-white hover:bg-rose-600'
              }`}
            >
              {variant.stock === 0 ? 'Out of Stock' : 'Add'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const SelectedItemRow = ({ item }) => (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-3">
        <div>
          <p className="font-medium text-gray-900">{item.name}</p>
          <p className="text-sm text-gray-500">{item.variant} • SKU: {item.sku}</p>
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <span className="font-semibold text-gray-900">₹{item.price}</span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => updateQuantity(item.id, item.quantity - 1)}
            className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-600"
          >
            <Minus size={14} />
          </button>
          <span className="w-12 text-center font-medium">{item.quantity}</span>
          <button
            onClick={() => updateQuantity(item.id, item.quantity + 1)}
            disabled={item.quantity >= item.stock}
            className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 disabled:opacity-50"
          >
            <Plus size={14} />
          </button>
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <span className="text-sm text-gray-600">{item.stock}</span>
        {item.stock <= 5 && (
          <AlertTriangle size={12} className="inline ml-1 text-yellow-500" />
        )}
      </td>
      <td className="px-4 py-3 text-center">
        <span className="font-semibold text-gray-900">₹{(item.price * item.quantity).toLocaleString()}</span>
      </td>
      <td className="px-4 py-3 text-center">
        <button
          onClick={() => removeItem(item.id)}
          className="p-1 rounded bg-red-100 hover:bg-red-200 text-red-600"
        >
          <Trash2 size={14} />
        </button>
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by product name, SKU, or barcode..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Grid */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <Package size={20} className="text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">Available Products</h2>
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                {filteredProducts.length} items
              </span>
            </div>
            
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <Package size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">No products found matching your search.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Selected Items */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Selected Items</h2>
            <p className="text-sm text-gray-500">{selectedItems.length} items selected</p>
          </div>
          
          {selectedItems.length === 0 ? (
            <div className="p-6 text-center">
              <Package size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-gray-500 text-sm">No items selected</p>
            </div>
          ) : (
            <>
              <div className="max-h-96 overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Price</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Qty</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Stock</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Total</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedItems.map(item => (
                      <SelectedItemRow key={item.id} item={item} />
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="p-6 border-t border-gray-100 bg-gray-50">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-semibold text-gray-900">Total Amount:</span>
                  <span className="text-xl font-bold text-rose-600">₹{getTotalAmount().toLocaleString()}</span>
                </div>
                <button className="w-full bg-rose-500 text-white py-2 rounded-lg hover:bg-rose-600 transition-colors font-medium">
                  Proceed to Billing
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
