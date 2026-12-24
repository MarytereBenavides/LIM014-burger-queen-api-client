import { NavLink, Outlet } from 'react-router';

export function AdminLayout() {
  return (
    <div className="admin">
      <nav className="admin__tabs" aria-label="Admin">
        <NavLink to="/admin/products">Menu</NavLink>
        <NavLink to="/admin/staff">Staff</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}
