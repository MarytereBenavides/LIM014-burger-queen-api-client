import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useStore } from '../../data/StoreContext.jsx';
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
  const signOut = useCallback(async () => {
    await store.signOut();
    setUser(null);
  }, [store]);

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Route guard. With `role`, only that role gets in and the rest go to the order screen. */
export function RequireAuth({ role }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user === undefined) return <Loading what="your session" />;
  if (!user) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/cashier" replace />;
  return <Outlet />;
}
