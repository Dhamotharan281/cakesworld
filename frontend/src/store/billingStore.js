import { create } from 'zustand';
import { products as initialProducts, generateBillNumber, generateTransactionId, companyInfo } from '../data/billingMockData';

const useBillingStore = create((set, get) => ({
  // Products state
  products: initialProducts,
  
  // Cart state
  cartItems: [],
  
  // Billing history
  billingHistory: JSON.parse(localStorage.getItem('billingHistory') || '[]'),
  
  // Current bill
  currentBill: null,
  
  // UI state
  showInvoice: false,

  // Product actions
  addProduct: (product) => set((state) => ({
    products: [...state.products, { ...product, id: Date.now().toString() }]
  })),

  updateProduct: (id, updates) => set((state) => ({
    products: state.products.map(p => p.id === id ? { ...p, ...updates } : p)
  })),

  deleteProduct: (id) => set((state) => ({
    products: state.products.filter(p => p.id !== id)
  })),

  updateProductStock: (id, newStock) => set((state) => ({
    products: state.products.map(p => p.id === id ? { ...p, stock: newStock } : p)
  })),

  // Cart actions
  addToCart: (product) => {
    const { cartItems, products } = get();
    const existingItem = cartItems.find(item => item.id === product.id);
    
    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        set((state) => ({
          cartItems: state.cartItems.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        }));
        return { success: true, message: 'Product quantity increased' };
      } else {
        return { success: false, message: 'Cannot add more items. Stock limit reached.' };
      }
    } else {
      if (product.stock > 0) {
        set((state) => ({
          cartItems: [...state.cartItems, { ...product, quantity: 1 }]
        }));
        return { success: true, message: 'Product added to cart' };
      } else {
        return { success: false, message: 'Product is out of stock' };
      }
    }
  },

  updateCartQuantity: (productId, newQuantity) => {
    if (newQuantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    
    set((state) => ({
      cartItems: state.cartItems.map(item => {
        if (item.id === productId) {
          const product = state.products.find(p => p.id === productId);
          return { ...item, quantity: Math.min(newQuantity, product?.stock || 0) };
        }
        return item;
      })
    }));
  },

  removeFromCart: (productId) => set((state) => ({
    cartItems: state.cartItems.filter(item => item.id !== productId)
  })),

  clearCart: () => set({ cartItems: [] }),

  // Billing calculations
  getSubtotal: () => {
    const { cartItems } = get();
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  getTax: () => {
    const subtotal = get().getSubtotal();
    return Math.round(subtotal * 0.05); // 5% GST
  },

  getTotal: () => {
    return get().getSubtotal() + get().getTax();
  },

  // Payment processing
  processPayment: (paymentMethod) => {
    const { cartItems, getSubtotal, getTax, getTotal } = get();
    
    if (cartItems.length === 0) {
      return { success: false, message: 'Please add items to cart first' };
    }

    const bill = {
      billNumber: generateBillNumber(),
      date: new Date().toISOString(),
      companyName: companyInfo.name,
      branchName: companyInfo.branch,
      items: [...cartItems],
      subtotal: getSubtotal(),
      tax: getTax(),
      total: getTotal(),
      paymentMethod,
      paymentStatus: 'paid',
      transactionId: paymentMethod === 'online' ? generateTransactionId() : null
    };

    // Update product stock
    cartItems.forEach(cartItem => {
      get().updateProductStock(cartItem.id, cartItem.stock - cartItem.quantity);
    });

    // Add to billing history
    set((state) => {
      const newHistory = [bill, ...state.billingHistory];
      localStorage.setItem('billingHistory', JSON.stringify(newHistory));
      return {
        billingHistory: newHistory,
        currentBill: bill,
        showInvoice: true,
        cartItems: []
      };
    });

    return { success: true, message: 'Payment processed successfully', bill };
  },

  // UI actions
  setShowInvoice: (show) => set({ showInvoice: show }),
  
  setCurrentBill: (bill) => set({ currentBill: bill }),

  // Initialize from localStorage
  initializeBilling: () => {
    const savedHistory = JSON.parse(localStorage.getItem('billingHistory') || '[]');
    set({ billingHistory: savedHistory });
  }
}));

export default useBillingStore;