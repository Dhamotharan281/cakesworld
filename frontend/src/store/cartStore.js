import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      selectedBranch: null,

      setSelectedBranch: (branch) => set({ selectedBranch: branch }),

      addItem: (product, quantity = 1, customizations = {}) => {
        const { items } = get();
        const key = `${product._id}-${JSON.stringify(customizations)}`;
        const existing = items.find(i => i.key === key);

        if (existing) {
          set({
            items: items.map(i =>
              i.key === key ? { ...i, quantity: i.quantity + quantity } : i
            ),
          });
        } else {
          set({
            items: [...items, {
              key,
              product,
              quantity,
              ...customizations,
            }],
          });
        }
        toast.success(`${product.name} added to cart! 🎂`, { icon: '🛒' });
      },

      removeItem: (key) => {
        set({ items: get().items.filter(i => i.key !== key) });
      },

      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          get().removeItem(key);
          return;
        }
        set({
          items: get().items.map(i => i.key === key ? { ...i, quantity } : i),
        });
      },

      clearCart: () => set({ items: [] }),

      getSubtotal: () => {
        return get().items.reduce((sum, item) => {
          const price = item.product.offerPrice || item.product.price;
          const toppingPrice = (item.toppings || []).reduce((s, t) => s + (t.price || 0), 0);
          return sum + (price + toppingPrice) * item.quantity;
        }, 0);
      },

      getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      isEmpty: () => get().items.length === 0,
    }),
    {
      name: 'ma-cake-cart',
    }
  )
);

export default useCartStore;
