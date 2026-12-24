import { createContext, useContext, useEffect, useState } from 'react';

const StoreContext = createContext(null);

export const StoreProvider = StoreContext.Provider;
export const useStore = () => useContext(StoreContext);

/** Live list of 'orders', 'products' or 'staff'. `data` is null until the first answer. */
export function useCollection(kind) {
  const store = useStore();
  const [state, setState] = useState({ data: null, error: null });
  useEffect(
    () =>
      store.subscribe(
        kind,
        (data) => setState({ data, error: null }),
        () => setState((s) => ({ ...s, error: 'The connection dropped. Reload the page to try again.' })),
      ),
    [store, kind],
  );
  return state;
}
