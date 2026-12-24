import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import {
  addDoc, collection, deleteDoc, doc, getDoc, getFirestore, onSnapshot, setDoc, Timestamp, updateDoc,
} from 'firebase/firestore';
import { buildOrder, moveOrder } from '../domain/orders.js';
import { isRole } from '../domain/roles.js';

const SIGN_IN_ERRORS = {
  'auth/invalid-email': 'That does not look like an email address.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
  'app/no-staff-record': 'This account is not on the staff list. Ask an admin to add it.',
  'app/no-role': 'This account has no role yet. Ask an admin to choose one.',
  'auth/network-request-failed': 'No connection. Check the network and try again.',
};

const toMillis = (value) => value?.toMillis?.() ?? null;
const toTimestamp = (ms) => (ms ? Timestamp.fromMillis(ms) : null);

// Orders keep the field names of the 2021 version: products, userId, dateEntry.
export const orderFromDoc = (id, d) => ({
  id,
  number: d.number ?? null,
  client: d.client ?? 'No name',
  status: d.status,
  items: (d.products ?? []).map((p) => ({ ...p, price: Number(p.price ?? 0), qty: Number(p.qty) })),
  takenBy: d.userId ?? null,
  createdAt: toMillis(d.dateEntry) ?? 0,
  readyAt: toMillis(d.dateProcessed),
  deliveredAt: toMillis(d.dateDelivered),
});

export const orderToDoc = (o) => ({
  number: o.number ?? null,
  client: o.client,
  status: o.status,
  products: o.items,
  userId: o.takenBy,
  dateEntry: toTimestamp(o.createdAt),
  dateProcessed: toTimestamp(o.readyAt),
  dateDelivered: toTimestamp(o.deliveredAt),
});

const readers = {
  orders: orderFromDoc,
  products: (id, d) => ({ ...d, id, price: Number(d.price) }),
  users: (id, d) => ({ ...d, id }),
};

export function createFirebaseStore(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const known = new Map();

  const profileOf = async (user) => {
    const found = await getDoc(doc(db, 'users', user.uid));
    if (!found.exists()) throw Object.assign(new Error('No staff record'), { code: 'app/no-staff-record' });
    const { name, role } = found.data();
    if (!isRole(role)) throw Object.assign(new Error('No role'), { code: 'app/no-role' });
    return { id: user.uid, email: user.email, name: name ?? user.email, role };
  };

  const save = async (name, { id, ...data }) => {
    if (id) await setDoc(doc(db, name, id), data, { merge: true });
    else await addDoc(collection(db, name), data);
  };

  return {
    isDemo: false,

    async signIn(email, password) {
      try {
        const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
        return await profileOf(user);
      } catch (error) {
        throw new Error(SIGN_IN_ERRORS[error.code] ?? 'The email or the password is not right.');
      }
    },
    signOut: () => signOut(auth),
    currentUser: () =>
      new Promise((resolve, reject) => {
        const stop = onAuthStateChanged(auth, (user) => {
          stop();
          if (user) profileOf(user).then(resolve, reject);
          else resolve(null);
        }, reject);
      }),

    subscribe(kind, onData, onError) {
      const name = kind === 'staff' ? 'users' : kind;
      return onSnapshot(collection(db, name), (snapshot) => {
        const list = snapshot.docs.map((d) => readers[name](d.id, d.data()));
        if (name === 'orders') list.forEach((o) => known.set(o.id, o));
        onData(list);
      }, onError);
    },

    async createOrder(draft) {
      const order = buildOrder(draft);
      const ref = await addDoc(collection(db, 'orders'), orderToDoc(order));
      return { ...order, id: ref.id };
    },
    async setOrderStatus(id, status) {
      const order = moveOrder(known.get(id), status);
      const { dateProcessed, dateDelivered } = orderToDoc(order);
      await updateDoc(doc(db, 'orders', id), { status, dateProcessed, dateDelivered });
      return order;
    },

    saveProduct: (product) => save('products', product),
    deleteProduct: (id) => deleteDoc(doc(db, 'products', id)),
    saveStaff: (person) => save('users', person),
    deleteStaff: (id) => deleteDoc(doc(db, 'users', id)),
  };
}
