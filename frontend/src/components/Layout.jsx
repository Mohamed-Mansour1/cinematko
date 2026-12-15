import { NavLink, Link, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Layout() {
  const { user, logout, loading } = useAuth();
  return <>
    <header className="navbar">
      <div className="nav-inner">
        <Link className="brand" to="/" aria-label="Cinematko home"><span className="brand-mark" aria-hidden="true">C</span>Cinematko<span className="brand-dot">.</span></Link>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>Movies</NavLink>
          <NavLink to="/cinemas">Cinemas</NavLink>
          {user && <NavLink to="/bookings">My bookings</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="account">
          {loading ? <span>Checking account…</span> : user ? <>
            <span className="username">{user.name}</span><button className="secondary small" onClick={logout}>Log out</button>
          </> : <><Link to="/login" className="secondary button small">Log in</Link><Link to="/register" className="button small">Join now</Link></>}
        </div>
      </div>
    </header>
    <main className="container"><Outlet /></main>
    <footer><span>Cinematko.</span><span>Course demonstration · Not a live cinema ticket service</span></footer>
  </>;
}
