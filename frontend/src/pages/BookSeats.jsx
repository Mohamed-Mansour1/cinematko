import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import Status from "../components/Status";
import { Poster } from "../components/MovieCard";
import { dateLabel, money } from "../format";

export default function BookSeats() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showtime, setShowtime] = useState(null);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  async function load() {
    try {
      const current = await api("/showtimes/" + id);
      setShowtime(current);
      setSelected(previous => previous.filter(number => current.seats.some(s => s.seatNumber === number && s.status === "available")));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { setSelected([]); setLoading(true); load(); }, [id]);
  function toggle(number) {
    setSelected(previous => previous.includes(number) ? previous.filter(s => s !== number) : previous.length < 10 ? [...previous, number] : previous);
  }
  async function confirm() {
    setError(""); setBusy(true);
    try {
      const booking = await api("/bookings", { method: "POST", body: { showtimeId: id, seats: selected } });
      navigate("/bookings", { state: { confirmed: booking._id } });
    } catch (err) { setError(err.message); await load(); }
    finally { setBusy(false); }
  }
  const rows = {};
  showtime?.seats.forEach(seat => { const row = seat.seatNumber.match(/^[A-Z]+/)?.[0] || "?"; (rows[row] ||= []).push(seat); });
  return <section className="section">
    <Status loading={loading} error={error} />
    {showtime && <>
      <Link className="text-link" to={"/movies/" + showtime.movie?._id}>← Back to showtimes</Link>
      <h1 className="seat-heading">Choose your seats</h1>
      <p className="muted">{showtime.movie?.title} · {showtime.cinema?.name} · {dateLabel(showtime.date)} at {showtime.startTime} (Cairo)</p>
      <div className="booking-layout">
        <div className="panel seat-panel">
          <div className="seat-panel-head"><h2>Auditorium</h2><span className="muted small-text">{showtime.seats.filter(s => s.status === "available").length} available · {showtime.seats.length} seats</span></div><div className="cinema-screen">SCREEN</div>
          <div className="seat-legend"><span><i className="available"></i> Available</span><span><i className="chosen"></i> Selected</span><span><i className="reserved"></i> Reserved</span></div>
          <div className="seat-scroll"><div className="seat-map">{Object.entries(rows).map(([row, seats]) =>
            <div className="seat-row" key={row}><span>{row}</span>{seats.map((seat, index) => <button key={seat.seatNumber} type="button" disabled={busy || seat.status === "reserved"} aria-pressed={selected.includes(seat.seatNumber)} aria-label={"Seat " + seat.seatNumber + (seat.status === "reserved" ? ", reserved" : "")} onClick={() => toggle(seat.seatNumber)} className={"seat " + (seats.length >= 6 && index === Math.ceil(seats.length / 2) ? "aisle-start " : "") + (seat.status === "reserved" ? "reserved" : selected.includes(seat.seatNumber) ? "chosen" : "available")}>{seat.seatNumber}</button>)}<span aria-hidden="true">{row}</span></div>
          )}</div></div>
          <p className="muted small-text">Select up to 10 seats. Seats are reserved only after confirmation.</p><button className="secondary small" type="button" disabled={!selected.length || busy} onClick={() => setSelected([])}>Clear selected seats</button>
        </div>
        <aside className="panel summary"><h2>Booking summary</h2><div className="booking-film">{showtime.movie && <Poster movie={showtime.movie} />}<div><strong>{showtime.movie?.title}</strong><p className="muted small-text">{showtime.cinema?.name}</p><p className="muted small-text">{dateLabel(showtime.date)} · {showtime.startTime}</p></div></div><p className="muted">Seats: {selected.join(", ") || "None selected"}</p><div className="row-between"><span>{selected.length} × {money(showtime.ticketPrice)}</span></div><hr/><div className="row-between"><strong>Total</strong><strong className="total">{money(showtime.ticketPrice * selected.length)}</strong></div><button disabled={busy || !selected.length} onClick={confirm}>{busy ? "Confirming…" : "Confirm booking"}</button><small className="muted">Demo reservation only. No payment is collected.</small></aside>
      </div>
    </>}
  </section>;
}
