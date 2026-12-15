import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../api";
import Status from "../components/Status";
import { dateLabel, money } from "../format";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState("");
  const { state } = useLocation();

  async function load() {
    try { setBookings(await api("/bookings/my")); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function cancel(id) {
    if (!window.confirm("Cancel this reservation and release your seats?")) return;
    setError(""); setMessage(""); setBusy(id);
    try {
      await api("/bookings/" + id + "/cancel", { method: "PATCH" });
      setMessage("Booking cancelled. Your seats are available again.");
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(null); }
  }

  return <section className="section">
    <div className="section-head"><div><p className="eyebrow">YOUR TICKETS</p><h1>My bookings</h1></div><Link className="button" to="/">Explore movies</Link></div>
    <Status loading={loading} error={error} />
    {(message || state?.confirmed) && <p className="notice success" role="status">{message || "Booking confirmed! Your tickets are reserved."}</p>}
    {!loading && !error && !bookings.length && <div className="empty"><h3>No bookings yet</h3><p>Choose a movie and reserve your seats to see your tickets here.</p><Link className="button" to="/">Find a movie</Link></div>}
    <div className="booking-list">{bookings.map(booking => <article className="panel booking-ticket" key={booking._id}>
      <div className="ticket-main"><div className="row-between"><h2>{booking.showtime?.movie?.title || "Movie"}</h2><span className={"status " + (booking.status === "confirmed" ? "confirmed" : "canceled")}>{booking.status}</span></div>
      <p className="muted">{booking.showtime?.cinema?.name} {booking.showtime && "· " + dateLabel(booking.showtime.date) + " at " + booking.showtime.startTime + " (Cairo)"}</p>
      <div className="chips">{booking.seats.map(seat => <span className="chip" key={seat}>{seat}</span>)}</div><p className="muted small-text">Booking reference: {booking._id}</p></div>
      <div className="ticket-side"><strong className="total">{money(booking.totalPrice)}</strong>{booking.canCancel && <button className="danger" disabled={busy === booking._id} onClick={() => cancel(booking._id)}>{busy === booking._id ? "Cancelling…" : "Cancel booking"}</button>}{!booking.canCancel && booking.status === "confirmed" && <p className="muted small-text">Cancellation unavailable</p>}</div>
    </article>)}</div>
  </section>;
}
