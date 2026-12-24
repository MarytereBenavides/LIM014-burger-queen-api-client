import { NavLink, Outlet } from 'react-router';
import { useStore } from '../data/StoreContext.jsx';
import { stationsFor } from '../domain/roles.js';
import { useAuth } from '../modules/auth/AuthContext.jsx';
import { Logo } from './Logo.jsx';
import { useToast } from './Toast.jsx';

export function Shell() {
  const store = useStore();
  const { user, signOut } = useAuth();
  const toast = useToast();
  const stations = stationsFor(user.role);
  const hasNav = stations.length > 1;

  const leave = () => {
    toast(null); // its Undo belongs to whoever is leaving
    return signOut();
  };

  return (
    <div className={hasNav ? 'shell' : 'shell shell--solo'}>
      <a className="skip" href="#content">Skip to content</a>
      <header className="bar">
        <Logo />
        {hasNav && (
          <nav className="stations" aria-label="Stations">
            {stations.map((s) => (
              <NavLink key={s.to} to={s.to}>{s.label}</NavLink>
            ))}
          </nav>
        )}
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
          <span className="bar__who">{user.name}</span>
          <button type="button" className="link-btn" onClick={leave}>Sign out</button>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
