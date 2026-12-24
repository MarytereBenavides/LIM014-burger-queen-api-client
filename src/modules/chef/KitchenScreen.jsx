import { useCollection } from '../../data/StoreContext.jsx';
import { formatDuration, heat, STATUS, withStatus } from '../../domain/orders.js';
import { Empty, Loading, Problem } from '../../shared/States.jsx';
import { useNow } from '../../shared/useNow.js';
import { useOrderMoves } from '../../shared/useOrderMoves.js';

const HEAT_LABEL = { fresh: 'On time', warm: 'Over 5 minutes', late: 'Over 10 minutes' };

export function KitchenScreen() {
  const { data: orders, error } = useCollection('orders');
  const move = useOrderMoves();
  const now = useNow();

  if (error) return <div className="kitchen"><Problem>{error}</Problem></div>;
  if (!orders) return <div className="kitchen"><Loading what="orders" /></div>;
  const pending = withStatus(orders, STATUS.pending);

  return (
    <div className="kitchen">
      <h1>{pending.length === 0 ? 'All cooked' : `${pending.length} to cook`}</h1>
      {pending.length === 0 && <Empty title="No orders waiting">New orders show up here as soon as they are sent.</Empty>}
      <ol className="tickets">
        {pending.map((order) => {
          const waited = now - order.createdAt;
          const level = heat(waited);
          return (
            <li key={order.id} className={`ticket ticket--${level}`} aria-label={`Order for ${order.client}`}>
              <header>
                <h2>{order.client}</h2>
                {order.number && <span>No. {order.number}</span>}
              </header>
              <p className="ticket__time">
                <span role="timer" aria-label="Waiting time">{formatDuration(waited)}</span>
                <small>{HEAT_LABEL[level]}</small>
              </p>
              <ul>
                {order.items.map((item) => (
                  <li key={item.productId}><b>{item.qty}</b> {item.name}</li>
                ))}
              </ul>
              <div className="ticket__actions">
                <button type="button" className="btn btn--ready" onClick={() => move(order, STATUS.ready, `${order.client}’s order is ready for pickup.`)}>Ready</button>
                <button type="button" className="btn btn--quiet" onClick={() => move(order, STATUS.canceled, `${order.client}’s order was canceled.`)}>Cancel</button>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
