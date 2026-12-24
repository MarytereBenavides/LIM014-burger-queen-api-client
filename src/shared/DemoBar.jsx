import { useNavigate } from 'react-router';
import { useCollection } from '../data/StoreContext.jsx';
import { STATUS, withStatus } from '../domain/orders.js';
import { homeOf, ROLES } from '../domain/roles.js';
import { useAuth } from '../modules/auth/AuthContext.jsx';

/** Demo only: one press changes who you are, so one visitor can follow an order through every station. */
export function DemoBar() {
  const { user, enterAs } = useAuth();
  const { data } = useCollection('orders');
  const navigate = useNavigate();
  const orders = data ?? [];
  const waiting = {
    cook: withStatus(orders, STATUS.pending).length,
    waiter: withStatus(orders, STATUS.ready).length,
  };

  return (
    <div className="demo-bar" role="group" aria-label="See the demo as">
      <span className="demo-bar__label" aria-hidden="true">See the demo as</span>
      {Object.entries(ROLES).map(([role, { label }]) => (
        <button
          key={role}
          type="button"
          aria-pressed={user.role === role}
          onClick={() => enterAs(role).then(() => navigate(homeOf(role)))}
        >
          {label}
          {waiting[role] > 0 && <> <b>{waiting[role]}</b><span className="sr-only"> waiting</span></>}
        </button>
      ))}
    </div>
  );
}
