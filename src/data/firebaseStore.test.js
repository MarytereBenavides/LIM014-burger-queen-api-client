import { Timestamp } from 'firebase/firestore';
import { orderFromDoc, orderToDoc } from './firebaseStore.js';

describe('orders in Firestore', () => {
  it('survive the round trip', () => {
    const order = {
      id: 'x', number: null, client: 'Ana', status: 'delivering', takenBy: 'u1',
      items: [{ productId: 'p', name: 'Fries', price: 5, qty: 2 }],
      createdAt: 1000, readyAt: 61_000, deliveredAt: null,
    };
    expect(orderFromDoc('x', orderToDoc(order))).toEqual(order);
  });

  it('reads records from the earlier version, which had no prices or cooking time', () => {
    const old = {
      client: 'Ana', status: 'pending', userId: 'u1',
      products: [{ productId: '1', name: 'Fries', qty: 2 }], dateEntry: Timestamp.fromMillis(5000),
    };
    expect(orderFromDoc('x', old)).toMatchObject({ createdAt: 5000, readyAt: null, items: [{ qty: 2, price: 0 }] });
  });
});
