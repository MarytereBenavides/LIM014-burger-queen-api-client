import { useNavigate, Link } from 'react-router';
import { useStore } from '../../data/StoreContext.jsx';
import { homeOf, ROLES } from '../../domain/roles.js';
import { FoodArt } from '../../shared/FoodArt.jsx';
import { Logo } from '../../shared/Logo.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

export function WelcomeScreen() {
  const store = useStore();
  const { enterAs } = useAuth();
  const navigate = useNavigate();

  const startAs = async (role) => {
    await enterAs(role);
    navigate(homeOf(role));
  };

  return (
    <div className="welcome">
      <header className="welcome__bar">
        <Logo />
        <Link to="/sign-in" className="link-btn">Sign in</Link>
      </header>
      <main className="welcome__main">
        <h1>
          <span>From “I’ll have”</span> <span>to “it’s ready”</span>
        </h1>
        <FoodArt art="double" className="welcome__burger" />
        <div className="welcome__end">
          <p>Take the order on a tablet, cook it by waiting time and call it at pickup.</p>
          {store.isDemo ? (
            <section className="roles" aria-labelledby="roles-title">
              <h2 id="roles-title">Try the demo as</h2>
              {Object.entries(ROLES).map(([role, { label, job }]) => (
                <button key={role} type="button" onClick={() => startAs(role)}>
                  <strong>{label}</strong> {job}
                </button>
              ))}
            </section>
          ) : (
            <Link to="/sign-in" className="btn btn--main btn--big">Sign in</Link>
          )}
        </div>
      </main>
    </div>
  );
}
