import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX_NOTIFICATIONS = 20;

const useCustomerSignalsStore = create(
  persist(
    (set, get) => ({
      favorites: [],
      notifications: [],
      favoriteAvailability: {},
      seenBranchOffers: {},

      toggleFavorite: (product) => {
        const existing = get().favorites.find((item) => item._id === product._id);

        if (existing) {
          set((state) => ({
            favorites: state.favorites.filter((item) => item._id !== product._id),
          }));
          return false;
        }

        const favorite = {
          _id: product._id,
          name: product.name,
          description: product.description || '',
          images: product.images || [],
          thumbnail: product.thumbnail || null,
          price: product.price || 0,
          offerPrice: product.offerPrice || null,
          flavour: product.flavour || '',
          servings: product.servings || '',
          preparationTime: product.preparationTime || null,
          rating: product.rating || 0,
          totalReviews: product.totalReviews || 0,
          branchId: product.branchId?._id || product.branchId || null,
        };

        set((state) => ({
          favorites: [favorite, ...state.favorites],
          favoriteAvailability: {
            ...state.favoriteAvailability,
            [product._id]: true,
          },
        }));
        return true;
      },

      isFavorite: (productId) => get().favorites.some((item) => item._id === productId),

      addNotification: (notification) => {
        const alreadyExists = get().notifications.some((item) => item.key === notification.key);
        if (alreadyExists) {
          return null;
        }

        const nextNotification = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          read: false,
          createdAt: new Date().toISOString(),
          ...notification,
        };

        set((state) => ({
          notifications: [nextNotification, ...state.notifications].slice(0, MAX_NOTIFICATIONS),
        }));

        return nextNotification;
      },

      markNotificationRead: (notificationId) => {
        set((state) => ({
          notifications: state.notifications.map((item) => (
            item.id === notificationId ? { ...item, read: true } : item
          )),
        }));
      },

      markAllNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((item) => ({ ...item, read: true })),
        }));
      },

      setFavoriteAvailability: (productId, isAvailable) => {
        set((state) => ({
          favoriteAvailability: {
            ...state.favoriteAvailability,
            [productId]: isAvailable,
          },
        }));
      },

      markBranchOfferSeen: (branchId) => {
        if (!branchId) return;
        set((state) => ({
          seenBranchOffers: {
            ...state.seenBranchOffers,
            [branchId]: true,
          },
        }));
      },
    }),
    {
      name: 'ma-cake-customer-signals',
      partialize: (state) => ({
        favorites: state.favorites,
        notifications: state.notifications,
        favoriteAvailability: state.favoriteAvailability,
        seenBranchOffers: state.seenBranchOffers,
      }),
    }
  )
);

export default useCustomerSignalsStore;
