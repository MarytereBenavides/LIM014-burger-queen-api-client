import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { DEMO_PASSWORD } from '../../data/sample.js';
import { useStore } from '../../data/StoreContext.jsx';
import { FoodArt } from '../../shared/FoodArt.jsx';
import { Logo } from '../../shared/Logo.jsx';
import { useAuth } from './AuthContext.jsx';

const DEMO_ACCOUNTS = [
  { label: 'Crew', email: 'crew@demo.test', can: 'Order, kitchen and pickup' },
  { label: 'Admin', email: 'admin@demo.test', can: 'Everything, plus menu and staff' },
];

export function SignInScreen() {
  const store = useStore();
  const { user, signIn } = useAuth();
  const from = useLocation().state?.from;
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const alert = useRef(null);

  useEffect(() => {
    if (error) alert.current?.focus();
  }, [error]);

  if (user) return <Navigate to={from ?? '/cashier'} replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Fill in your email and your password.');
      return;
    }
    setBusy(true);
    try {
      await signIn(form.email, form.password);
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  };

  return (
    <div className="sign-in">
      <div className="sign-in__art" aria-hidden="true">
        <FoodArt art="fries" /><FoodArt art="double" /><FoodArt art="soda" />
      </div>
      <main className="sign-in__panel">
        <Link to="/" className="plain"><Logo /></Link>
        <h1>Start your shift</h1>
        <form onSubmit={submit} noValidate>
          {error && <p className="form-error" role="alert" tabIndex={-1} ref={alert}>{error}</p>}
          <label className="field">
            Email
            <input type="email" name="email" autoComplete="username" value={form.email} onChange={change} />
          </label>
          <label className="field">
            Password
            <input type="password" name="password" autoComplete="current-password" value={form.password} onChange={change} />
          </label>
          <button className="btn btn--main" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        {store.isDemo && (
          <section className="demo-accounts" aria-label="Demo accounts">
            <p>This is a demo with made-up data. Pick an account to fill in the form:</p>
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                type="button"
                onClick={() => {
                  setError('');
                  setForm({ email: a.email, password: DEMO_PASSWORD });
                }}
              >
                <strong>{a.label}</strong> {a.can}
              </button>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
