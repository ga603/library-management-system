import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyLibraryPage from './pages/MyLibraryPage.jsx';
import NotFound from './pages/NotFound.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import AdminBookings from './pages/admin/AdminBookings.jsx';
import AdminBooks from './pages/admin/AdminBooks.jsx';
import AdminBorrowRequests from './pages/admin/AdminBorrowRequests.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';

export default function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/reading-list" element={<ReadingListPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/book-space"
              element={
                <ProtectedRoute>
                  <SpaceBookingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-library"
              element={
                <ProtectedRoute>
                  <MyLibraryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="LIBRARIAN">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/borrow-requests" replace />} />
              <Route path="borrow-requests" element={<AdminBorrowRequests />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="books" element={<AdminBooks />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </ReadingListProvider>
    </AuthProvider>
  );
}
