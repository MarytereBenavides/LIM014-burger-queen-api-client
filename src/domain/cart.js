// A cart is a list of lines: { productId, name, price, qty }. Every function returns a new list.

export function addItem(cart, product) {
  if (cart.some((line) => line.productId === product.id)) {
    return changeQty(cart, product.id, 1);
  }
  return [...cart, { productId: product.id, name: product.name, price: product.price, qty: 1 }];
}

export function changeQty(cart, productId, delta) {
  return cart
    .map((line) => (line.productId === productId ? { ...line, qty: line.qty + delta } : line))
    .filter((line) => line.qty > 0);
}

export function removeItem(cart, productId) {
  return cart.filter((line) => line.productId !== productId);
}

export function qtyOf(cart, productId) {
  return cart.find((line) => line.productId === productId)?.qty ?? 0;
}

export function cartCount(cart) {
  return cart.reduce((sum, line) => sum + line.qty, 0);
}

// Adds in cents so prices like 4.10 don't pick up floating point noise.
export function cartTotal(cart) {
  return cart.reduce((sum, line) => sum + Math.round(line.price * 100) * line.qty, 0) / 100;
}

export function formatPrice(amount) {
  return `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}
