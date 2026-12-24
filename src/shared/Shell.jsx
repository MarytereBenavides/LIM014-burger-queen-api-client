import { NavLink, Outlet, useNavigate } from 'react-router';
import { useStore } from '../data/StoreContext.jsx';
import { useAuth } from '../modules/auth/AuthContext.jsx';
import { Logo } from './Logo.jsx';
import { useToast } from './Toast.jsx';

const STATIONS = [
  { to: '/cashier', label: 'Order' },
  { to: '/kitchen', label: 'Kitchen' },
  { to: '/pickup', label: 'Pickup' },
];

export function Shell() {
  const store = useStore();
  const { user, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const stations = user.role === 'admin' ? [...STATIONS, { to: '/admin', label: 'Admin' }] : STATIONS;

  return (
    <div className="shell">
      <a className="skip" href="#content">Skip to content</a>
      <header className="bar">
        <Logo />
        <nav className="stations" aria-label="Stations">
          {stations.map((s) => (
            <NavLink key={s.to} to={s.to}>{s.label}</NavLink>
          ))}
        </nav>
        <div className="bar__end">
          {store.isDemo && (
            <button
              type="button"
              className="demo-pill"
              onClick={() => store.reset().then(() => toast('Sample data is back to the start.'))}
              title="Everything here is made up and saved only in this browser"
            >
              Demo data <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              // Leave first: signing out here would send this screen to the sign-in form.
              navigate('/');
              signOut();
            }}
          >
            Sign out
          </button>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
