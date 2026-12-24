import { STATUS } from '../domain/orders.js';
import { SAMPLE_PRODUCTS } from './menu.js';

// Everything here is made up for the demo.
export const DEMO_PASSWORD = 'demo';
export const DEMO_STAFF = [
  { id: 'u2', name: 'Demo cashier', email: 'cashier@demo.test', role: 'cashier' },
  { id: 'u3', name: 'Demo cook', email: 'cook@demo.test', role: 'cook' },
  { id: 'u4', name: 'Demo waiter', email: 'waiter@demo.test', role: 'waiter' },
  { id: 'u1', name: 'Demo admin', email: 'admin@demo.test', role: 'admin' },
];

const MIN = 60_000;
const line = (id, qty) => {
  const { name, price } = SAMPLE_PRODUCTS.find((p) => p.id === id);
  return { productId: id, name, price, qty };
};

export function sampleData(now = Date.now()) {
  return {
    products: SAMPLE_PRODUCTS,
    staff: DEMO_STAFF,
    orders: [
      order('o1', 101, 'Rosa', STATUS.delivered, now - 38 * MIN, [line('p5', 1), line('p11', 1)], 7, 9),
      order('o2', 102, 'Mateo', STATUS.ready, now - 14 * MIN, [line('p6', 2), line('p7', 1), line('p12', 1)], 9),
      order('o3', 103, 'Lucía', STATUS.pending, now - 11 * MIN, [line('p6', 1), line('p8', 2), line('p9', 1)]),
      order('o4', 104, 'Bruno', STATUS.pending, now - 6 * MIN, [line('p5', 3), line('p7', 3)]),
      order('o5', 105, 'Abril', STATUS.pending, now - 1 * MIN, [line('p3', 1), line('p2', 1)]),
    ],
  };
}

function order(id, number, client, status, createdAt, items, readyMin, deliveredMin) {
  return {
    id,
    number,
    client,
    status,
    items,
    takenBy: 'u2',
    createdAt,
    readyAt: readyMin ? createdAt + readyMin * MIN : null,
    deliveredAt: deliveredMin ? createdAt + deliveredMin * MIN : null,
  };
}
