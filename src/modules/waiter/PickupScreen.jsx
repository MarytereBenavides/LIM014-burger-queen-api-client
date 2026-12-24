import { useCollection } from '../../data/StoreContext.jsx';
import { formatDuration, prepTime, STATUS, withStatus } from '../../domain/orders.js';
import { Empty, Loading, Problem } from '../../shared/States.jsx';
import { useNow } from '../../shared/useNow.js';
import { useOrderMoves } from '../../shared/useOrderMoves.js';

const summary = (order) => order.items.map((i) => `${i.qty} ${i.name}`).join(', ');

export function PickupScreen() {
  const { data: orders, error } = useCollection('orders');
  const move = useOrderMoves();
  const now = useNow();

  if (error) return <div className="pickup"><Problem>{error}</Problem></div>;
  if (!orders) return <div className="pickup"><Loading what="orders" /></div>;
  const ready = withStatus(orders, STATUS.ready);
  const done = withStatus(orders, STATUS.delivered).sort((a, b) => b.deliveredAt - a.deliveredAt).slice(0, 8);

  return (
    <div className="pickup">
      <section aria-labelledby="ready-title">
        <h1 id="ready-title">Ready to hand over</h1>
        {ready.length === 0 && <Empty title="Nothing to hand over">Orders land here when the kitchen marks them ready.</Empty>}
        <ol className="calls">
          {ready.map((order) => (
            <li key={order.id} aria-label={`Order for ${order.client}`}>
              <h2>{order.client}</h2>
              <p>{summary(order)}</p>
              <p className="calls__time">Cooked in {formatDuration(prepTime(order) ?? 0)}, waiting {formatDuration(now - (order.readyAt ?? now))}</p>
              <button type="button" className="btn btn--main" onClick={() => move(order, STATUS.delivered, `${order.client} has their order.`)}>Delivered</button>
            </li>
          ))}
        </ol>
      </section>
      <section className="handed" aria-labelledby="handed-title">
        <h2 id="handed-title">Last handed over</h2>
        {done.length === 0 ? <p>None yet.</p> : (
          <ul>
            {done.map((order) => (
              <li key={order.id}>
                <strong>{order.client}</strong>
                <span>{summary(order)}</span>
                {prepTime(order) !== null && <span>Cooked in {formatDuration(prepTime(order))}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
