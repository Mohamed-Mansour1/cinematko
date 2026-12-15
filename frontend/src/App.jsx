import { Route, Routes, Link } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Cinemas from "./pages/Cinemas";
import MovieDetails from "./pages/MovieDetails";
import AuthPage from "./pages/AuthPage";
import BookSeats from "./pages/BookSeats";
import MyBookings from "./pages/MyBookings";
import Admin from "./pages/Admin";

export default function App() {
  return <Routes><Route element={<Layout />}>
    <Route index element={<Home />} />
    <Route path="cinemas" element={<Cinemas />} />
    <Route path="movies/:id" element={<MovieDetails />} />
    <Route path="login" element={<AuthPage key="login" />} />
    <Route path="register" element={<AuthPage key="register" register />} />
    <Route path="showtimes/:id/book" element={<ProtectedRoute><BookSeats /></ProtectedRoute>} />
    <Route path="bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
    <Route path="admin" element={<ProtectedRoute admin><Admin /></ProtectedRoute>} />
    <Route path="*" element={<div className="empty"><h1>Page not found</h1><Link to="/" className="button">Return home</Link></div>} />
  </Route></Routes>;
}
