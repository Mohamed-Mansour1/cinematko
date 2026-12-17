import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Status from "../components/Status";
import { demoCinema, webUrl } from "../demoArtwork";
import { dateLabel, money } from "../format";

function CinemaPhoto({ cinema }) {
  const [failed, setFailed] = useState(false);
  const local = demoCinema(cinema.name);
  const custom = webUrl(cinema.imageUrl);
  const url = !failed && custom ? custom : local;
  return <div className="cinema-photo">
    {url ? <img alt={cinema.name + (custom && !failed ? " photo" : " concept artwork")} src={url} loading="lazy" onError={e => {
      if (custom && !failed) setFailed(true);
      else e.currentTarget.style.display = "none";
    }} /> : <span>Cinema</span>}
    {local && (!custom || failed) && <span className="photo-caption">Illustrative demo venue</span>}
  </div>;
}
function CinemaCard({ cinema, showtimes }) {
  const films = new Map();
  for (const showtime of showtimes) if (!films.has(showtime.movie._id)) films.set(showtime.movie._id, showtime);
  return <article className="panel cinema-card">
    <CinemaPhoto cinema={cinema} />
    <div className="cinema-card-body">
      <p className="gold small-text">{cinema.city}</p>
      <h2>{cinema.name}</h2><p className="muted">{cinema.address}</p>
      <div className="chips">{cinema.facilities?.map(item => <span className="chip" key={item}>{item}</span>)}</div>
      <details className="cinema-schedule">
        <summary>{films.size ? "Upcoming movies (" + films.size + ")" : "No upcoming movies"}</summary>
        {[...films.values()].map(s => <Link className="cinema-film" key={s.movie._id} to={"/movies/" + s.movie._id + "?cinema=" + encodeURIComponent(cinema._id) + "#showtimes"}>
          <div><strong>{s.movie.title}</strong><span className="muted small-text">{dateLabel(s.date)} · {s.startTime} (Cairo)</span></div><span className="gold small-text">{money(s.ticketPrice)} →</span>
        </Link>)}
      </details>
    </div>
  </article>;
}
export default function Cinemas() {
  const [cinemas, setCinemas] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api("/cinemas"), api("/showtimes")]).then(([venues, times]) => { setCinemas(venues); setShowtimes(times); }).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);
  const visible = cinemas.filter(c => !city || c.city === city);
  return <section className="section">
    <div className="section-head"><div><h1>Cinemas</h1><p className="muted">Choose a venue and find its upcoming movies.</p></div></div>
    <div className="filters catalog-filters"><label>City<select value={city} onChange={e => setCity(e.target.value)}><option value="">All cities</option>{[...new Set(cinemas.map(c => c.city))].sort().map(item => <option key={item}>{item}</option>)}</select></label></div>
    <Status loading={loading} error={error} />
    {!loading && !error && !visible.length && <p className="notice">No cinemas match your search.</p>}
    <div className="cinema-grid">{visible.map(cinema => <CinemaCard key={cinema._id} cinema={cinema} showtimes={showtimes.filter(s => s.cinema._id === cinema._id)} />)}</div>
  </section>;
}
