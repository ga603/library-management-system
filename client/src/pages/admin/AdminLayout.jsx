import { NavLink, Outlet } from 'react-router-dom';

/** The heading and tabs shared by every admin page. */
export default function AdminLayout() {
  return (
    <>
      <title>Admin · Library Catalog</title>
      <h1>Library admin</h1>
      <nav className="tabs" aria-label="Admin">
        <NavLink to="/admin/borrow-requests">Borrow requests</NavLink>
        <NavLink to="/admin/bookings">Bookings</NavLink>
        <NavLink to="/admin/books">Books</NavLink>
      </nav>
      <Outlet />
    </>
  );
}
