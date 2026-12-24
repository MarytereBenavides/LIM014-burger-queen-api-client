/** Who works where. Each role has one station; the admin can open all of them. */
export const ROLES = {
  cashier: { label: 'Cashier', job: 'Takes the order', home: '/cashier' },
  cook: { label: 'Cook', job: 'Makes it in the kitchen', home: '/kitchen' },
  waiter: { label: 'Waiter', job: 'Hands it over', home: '/pickup' },
  admin: { label: 'Admin', job: 'Runs the menu and the staff', home: '/admin' },
};

export const STATIONS = [
  { to: '/cashier', label: 'Order', role: 'cashier' },
  { to: '/kitchen', label: 'Kitchen', role: 'cook' },
  { to: '/pickup', label: 'Pickup', role: 'waiter' },
  { to: '/admin', label: 'Admin', role: 'admin' },
];

export const isRole = (role) => Object.hasOwn(ROLES, role ?? '');

/** `station` is the role that works there. */
export const canOpen = (role, station) => role === 'admin' || role === station;

export const stationsFor = (role) => STATIONS.filter((s) => canOpen(role, s.role));

export const homeOf = (role) => ROLES[role]?.home ?? '/';
