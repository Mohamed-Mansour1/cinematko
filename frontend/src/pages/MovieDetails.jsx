import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { Poster } from "../components/MovieCard";
import Status from "../components/Status";
import Reviews from "../components/Reviews";
import { dateLabel, money } from "../format";

export default function MovieDetails() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [cinema, setCinema] = useState("");
  const [sort, setSort] = useState("time");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true); setError(""); setMovie(null); setCity(""); setDate(""); setCinema("");
    Promise.all([api("/movies/" + id), api("/showtimes?movie=" + encodeURIComponent(id))])
      .then(([movie, showtimes]) => { setMovie(movie); setShowtimes(showtimes); })
      .catch(err => setError(err.message)).finally(() => setLoading(false));
  }, [id]);
  const filtered = showtimes.filter(s => (!city || s.cinema.city === city) && (!cinema || s.cinema._id === cinema) && (!date || s.date.slice(0, 10) === date));
  if (sort === "price") filtered.sort((a, b) => a.ticketPrice - b.ticketPrice);
  const options = [...new Map(showtimes.map(s => [s.cinema._id, s.cinema])).values()];
  return <section className="section">
    <Link className="text-link" to="/">← Back to movies</Link>
    <Status loading={loading} error={error} />
    {movie && <>
      <div className="movie-detail panel"><Poster movie={movie} /><div>
        <p className="eyebrow">{movie.genre?.join(" · ")}</p><h1>{movie.title}</h1><p className="muted">{movie.duration} min · {movie.language} {movie.ageRating && <span className="age">{movie.ageRating}</span>}</p>
        <p className="description">{movie.description}</p>
        <a href="#showtimes" className="button">Find showtimes</a>
      </div></div>
      <section id="showtimes" className="section">
        <div className="section-head"><div><p className="eyebrow">BOOK YOUR SEATS</p><h2>Compare showtimes</h2></div><p className="muted small-text">All times in Cairo</p></div>
        <div className="filters"><label>City<select value={city} onChange={e => { setCity(e.target.value); setCinema(""); }}><option value="">All cities</option>{[...new Set(showtimes.map(s => s.cinema.city))].sort().map(item => <option key={item}>{item}</option>)}</select></label>
          <label>Cinema<select value={cinema} onChange={e => setCinema(e.target.value)}><option value="">All cinemas</option>{options.filter(c => !city || c.city === city).map(item => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label>
          <label>Date<select value={date} onChange={e => setDate(e.target.value)}><option value="">All dates</option>{[...new Set(showtimes.map(s => s.date.slice(0, 10)))].sort().map(item => <option key={item} value={item}>{dateLabel(item)}</option>)}</select></label>
          <label>Sort<select value={sort} onChange={e => setSort(e.target.value)}><option value="time">Date & time</option><option value="price">Lowest price</option></select></label></div>
        {!filtered.length && <p className="notice">No upcoming showtimes match your filters.</p>}
        <div className="showtime-list">{filtered.map(showtime => {
          const available = showtime.seats.filter(s => s.status === "available").length;
          return <article className="panel showtime-row" key={showtime._id}>
            <div><h3>{showtime.cinema.name}</h3><span className="muted">{showtime.cinema.city} · {dateLabel(showtime.date)}</span></div><div><strong>{showtime.startTime}</strong><p className="muted small-text">{available} seats left</p></div><strong>{money(showtime.ticketPrice)}</strong>{available ? <Link className="button" to={"/showtimes/" + showtime._id + "/book"}>Select seats</Link> : <span className="status canceled">Sold out</span>}
          </article>;
        })}</div>
      </section>
      <Reviews key={movie._id} movieId={movie._id} />
    </>}
  </section>;
}
