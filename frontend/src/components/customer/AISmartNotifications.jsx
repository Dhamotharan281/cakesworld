import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Cake, Sparkles, Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { productAPI } from '../../services/api';
import useCartStore from '../../store/cartStore';
import useCustomerSignalsStore from '../../store/customerSignalsStore';

const POLL_INTERVAL_MS = 60000;

const getNotificationIcon = (type) => {
  if (type === 'stock') return Cake;
  if (type === 'offer') return Tag;
  return Sparkles;
};

const getToastIcon = (type) => {
  if (type === 'stock') return '🎂';
  if (type === 'offer') return '🏷️';
  return '✨';
};

export default function AISmartNotifications() {
  const [isOpen, setIsOpen] = useState(false);
  const seenToastIdsRef = useRef(new Set());
  const { selectedBranch } = useCartStore();
  const {
    favorites,
    notifications,
    favoriteAvailability,
    seenBranchOffers,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    setFavoriteAvailability,
    markBranchOfferSeen,
  } = useCustomerSignalsStore();

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  useEffect(() => {
    const offerBranchId = selectedBranch?._id;
    if (!offerBranchId || seenBranchOffers[offerBranchId]) {
      return;
    }

    const created = addNotification({
      key: `offer-${offerBranchId}`,
      type: 'offer',
      title: 'AI Offer Alert',
      message: `20% offer is active in ${selectedBranch.name}. Use code FIRSTCAKE on your next order.`,
      branchId: offerBranchId,
    });

    if (created) {
      markBranchOfferSeen(offerBranchId);
    }
  }, [selectedBranch, seenBranchOffers, addNotification, markBranchOfferSeen]);

  useEffect(() => {
    let cancelled = false;

    const syncFavorites = async () => {
      if (favorites.length === 0) return;

      try {
        const params = { limit: 100 };
        if (selectedBranch?._id) {
          params.branch = selectedBranch._id;
        }

        const { data } = await productAPI.getAll(params);
        if (cancelled) return;

        const products = data.products || [];
        const availableIds = new Set(products.map((product) => product._id));

        favorites.forEach((favorite) => {
          const wasAvailable = favoriteAvailability[favorite._id];
          const isAvailableNow = availableIds.has(favorite._id);

          if (wasAvailable === false && isAvailableNow) {
            addNotification({
              key: `stock-${favorite._id}-${selectedBranch?._id || 'all'}`,
              type: 'stock',
              title: 'AI Stock Alert',
              message: `${favorite.name} is back in stock${selectedBranch?.name ? ` at ${selectedBranch.name}` : ''}.`,
              branchId: selectedBranch?._id || null,
              productId: favorite._id,
              product: favorite,
            });
          }

          setFavoriteAvailability(favorite._id, isAvailableNow);
        });
      } catch (_error) {
        // Ignore polling errors. This is a convenience feature.
      }
    };

    syncFavorites();
    const intervalId = window.setInterval(syncFavorites, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [favorites, selectedBranch, favoriteAvailability, addNotification, setFavoriteAvailability]);

  useEffect(() => {
    notifications.forEach((notification) => {
      if (seenToastIdsRef.current.has(notification.id)) {
        return;
      }

      seenToastIdsRef.current.add(notification.id);
      toast(notification.message, {
        icon: getToastIcon(notification.type),
      });
    });
  }, [notifications]);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative p-2 rounded-xl text-gray-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
        aria-label="AI notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-rose-500 text-white text-[11px] rounded-full flex items-center justify-center font-bold">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 w-[320px] bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fade-in">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">AI Notifications</p>
              <p className="text-xs text-gray-500">Stock alerts and branch offers</p>
            </div>
            <div className="flex items-center gap-2">
              {notifications.length > 0 && (
                <button
                  onClick={() => markAllNotificationsRead()}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <div className="mx-auto w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-3">
                  <Sparkles size={18} />
                </div>
                <p className="text-sm font-medium text-gray-800">No AI alerts yet</p>
                <p className="text-xs text-gray-500 mt-1">Favorite cakes to get back-in-stock notifications.</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const Icon = getNotificationIcon(notification.type);
                return (
                  <button
                    key={notification.id}
                    onClick={() => markNotificationRead(notification.id)}
                    className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-rose-50/60 transition-colors ${
                      notification.read ? 'bg-white' : 'bg-rose-50/40'
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0">
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900">{notification.title}</p>
                        <p className="text-xs text-gray-600 mt-1 leading-relaxed">{notification.message}</p>
                        <p className="text-[11px] text-gray-400 mt-2">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
