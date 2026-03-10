import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Package, AlertTriangle } from 'lucide-react';
import useBillingStore from '../../store/billingStore';

export default function ProductsPage() {
  const { 
    products, 
    addToCart,
    addProduct,
    updateProduct,
    deleteProduct 
  } = useBillingStore();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const handleAddToBill = (product) => {
    const result = addToCart(product);
    alert(result.message);
  };

  const ProductCard = ({ product }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
        <Package size={32} className="text-gray-400" />
      </div>
      
      <div className="space-y-2">
        <h3 className="font-semibold text-gray-900">{product.name}</h3>
        <p className="text-sm text-gray-500">{product.category}</p>
        <p className="text-lg font-bold text-green-600">₹{product.price}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className={`text-sm ${
              product.stock > 5 ? 'text-green-600' : 
              product.stock > 0 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              Stock: {product.stock}
            </span>
            {product.stock <= 5 && product.stock > 0 && (
              <AlertTriangle size={14} className="text-yellow-500" />
            )}
          </div>
          <span className="text-xs text-gray-400">SKU: {product.sku}</span>
        </div>
        
        <div className="flex gap-2 pt-2">
          <button
            onClick={() => handleAddToBill(product)}
            disabled={product.stock === 0}
            className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${
              product.stock === 0
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-rose-500 text-white hover:bg-rose-600'
            }`}
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Bill'}
          </button>
          <button
            onClick={() => setEditingProduct(product)}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
          >
            <Edit size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Products</h2>
          <p className="text-gray-500">Manage your cake shop products</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{products.length}</p>
            </div>
            <Package className="text-blue-500" size={24} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Products</p>
              <p className="text-2xl font-bold text-green-600">{products.filter(p => p.status === 'active').length}</p>
            </div>
            <Package className="text-green-500" size={24} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Low Stock</p>
              <p className="text-2xl font-bold text-yellow-600">{products.filter(p => p.stock <= 5 && p.stock > 0).length}</p>
            </div>
            <AlertTriangle className="text-yellow-500" size={24} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Out of Stock</p>
              <p className="text-2xl font-bold text-red-600">{products.filter(p => p.stock === 0).length}</p>
            </div>
            <AlertTriangle className="text-red-500" size={24} />
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Catalog</h3>
        
        {products.length === 0 ? (
          <div className="text-center py-12">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No products found. Add your first product to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.filter(p => p.status === 'active').map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}