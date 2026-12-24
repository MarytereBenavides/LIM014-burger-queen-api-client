import { useNavigate, Link } from 'react-router';
import { DEMO_PASSWORD } from '../../data/sample.js';
import { useStore } from '../../data/StoreContext.jsx';
import { FoodArt } from '../../shared/FoodArt.jsx';
import { Logo } from '../../shared/Logo.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

export function WelcomeScreen() {
  const store = useStore();
  const { user, signIn } = useAuth();
  const navigate = useNavigate();

  const startDemo = async () => {
    if (!user) await signIn('admin@demo.test', DEMO_PASSWORD);
    navigate('/cashier');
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
            <button type="button" className="btn btn--main btn--big" onClick={startDemo}>Try the demo</button>
          ) : (
            <Link to="/sign-in" className="btn btn--main btn--big">Sign in</Link>
          )}
        </div>
      </main>
    </div>
  );
}
