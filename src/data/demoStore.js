import { buildOrder, moveOrder } from '../domain/orders.js';
import { DEMO_PASSWORD, DEMO_STAFF, sampleData } from './sample.js';

// The number goes up when the shape of the data changes, so a browser that kept old data starts fresh.
export const DATA_KEY = 'burger-queen:demo:2';
const SESSION_KEY = 'burger-queen:session';

// Some browsers block storage (private windows, embedded pages). The demo then lives in memory.
function safeStorage(storage) {
  const memory = new Map();
  return {
    get(key) {
      try {
        return storage().getItem(key) ?? memory.get(key) ?? null;
      } catch {
        return memory.get(key) ?? null;
      }
    },
    set(key, value) {
      memory.set(key, value);
      try {
        storage().setItem(key, value);
      } catch {
        /* memory already has it */
      }
    },
    remove(key) {
      memory.delete(key);
      try {
        storage().removeItem(key);
      } catch {
        /* nothing to remove */
      }
    },
  };
}

const newId = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);

/**
 * Same interface as firebaseStore, kept in the browser. Two tabs of the demo stay in step
 * through the `storage` event, so an order sent in one shows up in the kitchen of the other.
 */
export function createDemoStore() {
  const local = safeStorage(() => window.localStorage);
  // One session per tab: a visitor can be the cashier in one and the admin in another.
  const tab = safeStorage(() => window.sessionStorage);
  const listeners = new Set();

  const read = () => {
    try {
      const saved = JSON.parse(local.get(DATA_KEY));
      if (saved?.products && saved?.orders && saved?.staff) return saved;
    } catch {
      /* fall through to fresh sample data */
    }
    const fresh = sampleData();
    local.set(DATA_KEY, JSON.stringify(fresh));
    return fresh;
  };

  const write = (change) => {
    const next = { ...read(), ...change };
    local.set(DATA_KEY, JSON.stringify(next));
    listeners.forEach((notify) => notify());
  };

  const upsert = (kind, item) => {
    const list = read()[kind];
    const saved = { ...item, id: item.id ?? newId() };
    write({
      [kind]: list.some((x) => x.id === saved.id)
        ? list.map((x) => (x.id === saved.id ? { ...x, ...saved } : x))
        : [...list, saved],
    });
    return saved;
  };

  const remove = (kind, id) => write({ [kind]: read()[kind].filter((x) => x.id !== id) });

  return {
    isDemo: true,

    async signIn(email, password) {
      const user = read().staff.find((u) => u.email === email.trim().toLowerCase());
      if (!user) throw new Error('No account uses that email. Try one of the demo accounts below.');
      if (password !== DEMO_PASSWORD) throw new Error('That password is not right. In the demo it is "demo".');
      tab.set(SESSION_KEY, user.id);
      return user;
    },
    /** One press in as a role. If the admin deleted everyone with it, its sample account comes back. */
    async enterAs(role) {
      const user = read().staff.find((u) => u.role === role) ?? upsert('staff', DEMO_STAFF.find((u) => u.role === role));
      tab.set(SESSION_KEY, user.id);
      return user;
    },
    async signOut() {
      tab.remove(SESSION_KEY);
    },
    async currentUser() {
      const id = tab.get(SESSION_KEY);
      return read().staff.find((u) => u.id === id) ?? null;
    },

    subscribe(kind, onData) {
      const notify = () => onData(read()[kind]);
      const onStorage = (e) => e.key === DATA_KEY && notify();
      listeners.add(notify);
      window.addEventListener('storage', onStorage);
      notify();
      return () => {
        listeners.delete(notify);
        window.removeEventListener('storage', onStorage);
      };
    },

    async createOrder(draft) {
      const { orders } = read();
      const number = Math.max(100, ...orders.map((o) => o.number)) + 1;
      return upsert('orders', { ...buildOrder(draft), number });
    },
    async setOrderStatus(id, status) {
      const order = read().orders.find((o) => o.id === id);
      return upsert('orders', moveOrder(order, status));
    },

    saveProduct: async (product) => upsert('products', product),
    deleteProduct: async (id) => remove('products', id),
    saveStaff: async (person) => upsert('staff', person),
    deleteStaff: async (id) => remove('staff', id),

    async reset() {
      write(sampleData());
    },
  };
}
