import { addItem, cartCount, cartTotal, changeQty, formatPrice, removeItem } from './cart.js';
import { buildOrder, formatDuration, heat, moveOrder, prepTime, STATUS, withStatus } from './orders.js';

const burger = { id: 'b', name: 'Classic burger', price: 10 };
const fries = { id: 'f', name: 'Fries', price: 4.1 };

describe('cart', () => {
  it('groups repeated items and adds them up in cents', () => {
    let cart = addItem(addItem(addItem([], burger), fries), fries);
    cart = changeQty(cart, 'f', 1);
    expect(cart).toHaveLength(2);
    expect(cartCount(cart)).toBe(4);
    expect(cartTotal(cart)).toBe(22.3);
    expect(formatPrice(22.3)).toBe('$22.30');
  });

  it('drops a line when it reaches zero, and never edits the list it was given', () => {
    const cart = addItem([], burger);
    expect(changeQty(cart, 'b', -1)).toEqual([]);
    expect(removeItem(cart, 'b')).toEqual([]);
    expect(cart[0].qty).toBe(1);
  });
});

describe('orders', () => {
  const items = addItem([], burger);

  it.each([
    ['no name', { client: '  ', items }, 'client'],
    ['no items', { client: 'Ana', items: [] }, 'items'],
  ])('refuses an order with %s', (_, draft, field) => {
    expect(() => buildOrder(draft)).toThrow(expect.objectContaining({ errors: expect.objectContaining({ [field]: expect.any(String) }) }));
  });

  it('records the cooking time once, and clears it when the step is undone', () => {
    const order = buildOrder({ client: ' Ana ', items }, 1000);
    const ready = moveOrder(order, STATUS.ready, 91_000);
    expect(order.client).toBe('Ana');
    expect(prepTime(ready)).toBe(90_000);
    const delivered = moveOrder(ready, STATUS.delivered, 200_000);
    expect(prepTime(moveOrder(delivered, STATUS.ready, 300_000))).toBe(90_000);
    expect(moveOrder(ready, STATUS.pending).readyAt).toBeNull();
  });

  it('lists the oldest order first', () => {
    const orders = [3, 1, 2].map((n) => ({ id: n, status: STATUS.pending, createdAt: n }));
    expect(withStatus(orders, STATUS.pending).map((o) => o.id)).toEqual([1, 2, 3]);
  });

  it('turns warm at 5 minutes and late at 10', () => {
    expect([299_999, 300_000, 599_999, 600_000].map(heat)).toEqual(['fresh', 'warm', 'warm', 'late']);
    expect(formatDuration(65_000)).toBe('1:05');
    expect(formatDuration(3_665_000)).toBe('1:01:05');
  });
});
