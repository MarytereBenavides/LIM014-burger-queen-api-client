import { Navigate, Route, Routes } from 'react-router';
import { StoreProvider } from './data/StoreContext.jsx';
import { AdminLayout } from './modules/admin/AdminLayout.jsx';
import { ProductsScreen } from './modules/admin/ProductsScreen.jsx';
import { StaffScreen } from './modules/admin/StaffScreen.jsx';
import { AuthProvider, RequireAuth } from './modules/auth/AuthContext.jsx';
import { SignInScreen } from './modules/auth/SignInScreen.jsx';
import { CashierScreen } from './modules/cashier/CashierScreen.jsx';
import { KitchenScreen } from './modules/chef/KitchenScreen.jsx';
import { PickupScreen } from './modules/waiter/PickupScreen.jsx';
import { WelcomeScreen } from './modules/welcome/WelcomeScreen.jsx';
import { Shell } from './shared/Shell.jsx';
import { ToastProvider } from './shared/Toast.jsx';

export function App({ store }) {
  return (
    <StoreProvider value={store}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route index element={<WelcomeScreen />} />
            <Route path="sign-in" element={<SignInScreen />} />
            <Route element={<RequireAuth />}>
              <Route element={<Shell />}>
                <Route path="cashier" element={<CashierScreen />} />
                <Route path="kitchen" element={<KitchenScreen />} />
                <Route path="pickup" element={<PickupScreen />} />
                <Route element={<RequireAuth role="admin" />}>
                  <Route path="admin" element={<AdminLayout />}>
                    <Route index element={<Navigate to="products" replace />} />
                    <Route path="products" element={<ProductsScreen />} />
                    <Route path="staff" element={<StaffScreen />} />
                  </Route>
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </StoreProvider>
  );
}
