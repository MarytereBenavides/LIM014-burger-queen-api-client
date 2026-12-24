import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useStore } from '../../data/StoreContext.jsx';
import { canOpen, homeOf } from '../../domain/roles.js';
import { Loading } from '../../shared/States.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const store = useStore();
  const [user, setUser] = useState(undefined); // undefined while we find out

  useEffect(() => {
    let active = true;
    store
      .currentUser()
      .catch(() => null)
      .then((found) => active && setUser(found));
    return () => {
      active = false;
    };
  }, [store]);

  const signIn = useCallback(
    async (email, password) => {
      const signedIn = await store.signIn(email, password);
      setUser(signedIn);
      return signedIn;
    },
    [store],
  );
  /** Demo only: start as a role, without the form. */
  const enterAs = useCallback(async (role) => setUser(await store.enterAs(role)), [store]);
  const signOut = useCallback(async () => {
    await store.signOut();
    setUser(null);
  }, [store]);

  const value = useMemo(() => ({ user, signIn, enterAs, signOut }), [user, signIn, enterAs, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Route guard. With `station`, only who works there gets in, and the rest go to their own screen. */
export function RequireAuth({ station }) {
  const store = useStore();
  const { user } = useAuth();
  const location = useLocation();
  if (user === undefined) return <Loading what="your session" />;
  // In the demo, the first page is where a role is chosen.
  if (!user && store.isDemo) return <Navigate to="/" replace />;
  if (!user) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  if (station && !canOpen(user.role, station)) return <Navigate to={homeOf(user.role)} replace />;
  return <Outlet />;
}
