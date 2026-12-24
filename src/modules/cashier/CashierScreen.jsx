import { useCallback, useMemo, useRef, useState } from 'react';
import { CATEGORIES, MENUS } from '../../data/menu.js';
import { useCollection, useStore } from '../../data/StoreContext.jsx';
import { addItem, cartCount, cartTotal, changeQty, formatPrice, qtyOf, removeItem } from '../../domain/cart.js';
import { validateOrder } from '../../domain/orders.js';
import { Empty, Loading, Problem } from '../../shared/States.jsx';
import { useToast } from '../../shared/Toast.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { OrderPanel } from './OrderPanel.jsx';
import { ProductTile } from './ProductTile.jsx';

// Breakfast is served until 11, so the screen opens on the menu that is on.
const menuForNow = () => (new Date().getHours() < 11 ? 'breakfast' : 'main');

export function CashierScreen() {
  const store = useStore();
  const toast = useToast();
  const { user } = useAuth();
  const { data: products, error } = useCollection('products');
  const [menu, setMenu] = useState(menuForNow);
  const [cart, setCart] = useState([]);
  const [client, setClient] = useState('');
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const nameInput = useRef(null);
  const closePanel = useCallback(() => setPanelOpen(false), []);

  const groups = useMemo(
    () =>
      CATEGORIES.filter((c) => c.menu === menu)
        .map((c) => ({ ...c, products: (products ?? []).filter((p) => p.type === c.type) }))
        .filter((c) => c.products.length),
    [products, menu],
  );

  const send = async (e) => {
    e.preventDefault();
    const found = validateOrder({ client, items: cart });
    setErrors(found);
    if (Object.keys(found).length) {
      if (found.client) nameInput.current?.focus();
      return;
    }
    setSending(true);
    try {
      const order = await store.createOrder({ client, items: cart, takenBy: user.id });
      setCart([]);
      setClient('');
      setPanelOpen(false);
      toast(`${order.client}’s order is in the kitchen.`);
    } catch {
      // The order stays on screen, so nothing has to be typed again.
      toast('The order was not sent. Check the connection and try again.', { tone: 'error' });
    } finally {
      setSending(false);
    }
  };

  const count = cartCount(cart);

  return (
    <div className="cashier">
      <section className="menu" aria-label="Menu" inert={panelOpen}>
        <h1 className="sr-only">Take an order</h1>
        <div className="menu-switch" role="group" aria-label="Which menu">
          {MENUS.map((m) => (
            <button key={m.id} type="button" aria-pressed={menu === m.id} onClick={() => setMenu(m.id)}>{m.label}</button>
          ))}
        </div>
        {error && <Problem>{error}</Problem>}
        {!products && !error && <Loading what="the menu" />}
        {products && !groups.length && <Empty title="Nothing on this menu yet">An admin can add products in Admin.</Empty>}
        <div className="groups">
          {groups.map((group) => (
            <section
              key={group.type}
              aria-labelledby={`cat-${group.label}`}
              style={{ '--span': Math.min(group.products.length, 4) }}
            >
              <h2 id={`cat-${group.label}`}>{group.label}</h2>
              <ul className="tiles">
                {group.products.map((product) => (
                  <ProductTile
                    key={product.id}
                    product={product}
                    qty={qtyOf(cart, product.id)}
                    onAdd={() => {
                      setCart((c) => addItem(c, product));
                      setErrors((x) => ({ ...x, items: undefined }));
                    }}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <OrderPanel
        open={panelOpen}
        onClose={closePanel}
        cart={cart}
        client={client}
        errors={errors}
        sending={sending}
        nameInput={nameInput}
        onClient={(value) => {
          setClient(value);
          if (errors.client) setErrors((x) => ({ ...x, client: undefined }));
        }}
        onQty={(id, delta) => setCart((c) => changeQty(c, id, delta))}
        onRemove={(id) => setCart((c) => removeItem(c, id))}
        onSend={send}
      />

      {count > 0 && (
        <button type="button" className="open-panel" aria-expanded={panelOpen} onClick={() => setPanelOpen(true)}>
          <span>{count === 1 ? '1 item' : `${count} items`}</span>
          <strong>{formatPrice(cartTotal(cart))}</strong>
          <span>See order</span>
        </button>
      )}
    </div>
  );
}
