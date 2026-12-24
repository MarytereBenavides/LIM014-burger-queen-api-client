// The status names are the ones the 2021 version stored, so old records still read correctly.
export const STATUS = {
  pending: 'pending', // sent to the kitchen
  ready: 'delivering', // cooked, waiting for pickup
  delivered: 'delivered',
  canceled: 'canceled',
};

export const WARM_AFTER = 5 * 60_000;
export const LATE_AFTER = 10 * 60_000;

export function validateOrder({ client, items }) {
  const errors = {};
  if (!client?.trim()) errors.client = 'Add a name so the order can be called at pickup.';
  if (!items?.length) errors.items = 'Add at least one item before sending the order.';
  return errors;
}

export function buildOrder({ client, items, takenBy }, now = Date.now()) {
  const errors = validateOrder({ client, items });
  if (Object.keys(errors).length) {
    throw Object.assign(new Error('The order is not complete.'), { errors });
  }
  return {
    client: client.trim(),
    items: items.map(({ productId, name, price, qty }) => ({ productId, name, price, qty })),
    status: STATUS.pending,
    takenBy: takenBy ?? null,
    createdAt: now,
    readyAt: null,
    deliveredAt: null,
  };
}

// Going back a step clears the time that step had recorded, which is what makes "Undo" safe.
export function moveOrder(order, status, now = Date.now()) {
  const next = { ...order, status };
  if (status === STATUS.pending) return { ...next, readyAt: null, deliveredAt: null };
  if (status === STATUS.ready) return { ...next, readyAt: order.readyAt ?? now, deliveredAt: null };
  if (status === STATUS.delivered) return { ...next, deliveredAt: now };
  return next;
}

export function withStatus(orders, status) {
  return orders.filter((o) => o.status === status).sort((a, b) => a.createdAt - b.createdAt);
}

export function prepTime(order) {
  return order.readyAt ? order.readyAt - order.createdAt : null;
}

export function heat(waitedMs) {
  if (waitedMs >= LATE_AFTER) return 'late';
  if (waitedMs >= WARM_AFTER) return 'warm';
  return 'fresh';
}

export function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}
