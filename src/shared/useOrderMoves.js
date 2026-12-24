import { useStore } from '../data/StoreContext.jsx';
import { useToast } from './Toast.jsx';

/** Moves an order to another status and offers to put it back. */
export function useOrderMoves() {
  const store = useStore();
  const toast = useToast();
  return async (order, status, message) => {
    try {
      await store.setOrderStatus(order.id, status);
      toast(message, {
        undo: () =>
          store
            .setOrderStatus(order.id, order.status)
            .catch(() => toast('The order could not be put back. Check the connection.', { tone: 'error' })),
      });
    } catch {
      toast('The order did not change. Check the connection and try again.', { tone: 'error' });
    }
  };
}
