import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

/** One message at a time, with an optional way back: toast('Order ready', { undo }). toast(null) clears it. */
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = useCallback((message, { undo, tone = 'ok' } = {}) => {
    setToast(message && { message, undo, tone, key: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), toast.undo ? 8000 : 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={useMemo(() => show, [show])}>
      {children}
      <div className="toast-area" role="status">
        {toast && (
          <div className={`toast toast--${toast.tone}`} key={toast.key}>
            <span>{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  toast.undo();
                  setToast(null);
                }}
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
