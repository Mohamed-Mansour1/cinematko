import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams, useLocation } from "react-router-dom";
import { api } from "../api";
import { Poster, AudienceRating } from "../components/MovieCard";
import Status from "../components/Status";
import Reviews from "../components/Reviews";
import { dateLabel, money } from "../format";
import { demoPoster, demoTeaser, webUrl } from "../demoArtwork";

function Trailer({ movie }) {
  const [opened, setOpened] = useState(false);
  const trailer = webUrl(movie.trailerUrl);
  const teaser = demoTeaser(movie.title);
  if (trailer) return <a className="button secondary" href={trailer} target="_blank" rel="noopener noreferrer">▶ Watch trailer</a>;
  if (!teaser) return null;
  return <>
    <button className="secondary" type="button" onClick={() => setOpened(!opened)} aria-expanded={opened} aria-controls="demo-teaser">{opened ? "Close demo teaser" : "▶ Watch demo teaser"}</button>
    {opened && <div id="demo-teaser" className="teaser-player"><video controls autoPlay playsInline muted src={teaser} aria-label={movie.title + " animated poster teaser"} />
      <p className="muted small-text">Original animated poster preview · not actual film footage</p>
    </div>}
  </>;
}

export default function MovieDetails() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const initialCinema = params.get("cinema") || "";
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [cinema, setCinema] = useState("");
  const [sort, setSort] = useState("time");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError(""); setMovie(null); setCity(""); setDate(""); setCinema(initialCinema); setSort("time");
    Promise.all([api("/movies/" + id), api("/showtimes?movie=" + encodeURIComponent(id))])
      .then(([film, times]) => { if (!cancelled) {
        setMovie(film); setShowtimes(times);
        const first = times.find(s => !initialCinema || s.cinema._id === initialCinema);
        setDate(first?.date?.slice(0, 10) || "");
      } })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, initialCinema]);
  useEffect(() => {
    if (!loading && movie && location.hash === "#showtimes") document.getElementById("showtimes")?.scrollIntoView();
  }, [loading, movie?._id, location.hash]);
  const filtered = showtimes.filter(s => (!city || s.cinema.city === city) && (!cinema || s.cinema._id === cinema) && (!date || s.date.slice(0, 10) === date));
  if (sort === "price") filtered.sort((a, b) => a.ticketPrice - b.ticketPrice);
  const options = [...new Map(showtimes.map(s => [s.cinema._id, s.cinema])).values()];
  const days = [...new Set(showtimes.filter(s => (!city || s.cinema.city === city) && (!cinema || s.cinema._id === cinema)).map(s => s.date.slice(0, 10)))].sort();
  function clearFilters() { setCity(""); setCinema(""); setDate(""); setSort("time"); }
  return <section className="section">
    <Link className="text-link" to="/">← Back to movies</Link>
    <Status loading={loading} error={error} />
    {movie && <>
      <div className="movie-detail panel"><Poster movie={movie} /><div>
        <p className="gold small-text">{movie.genre?.join(" · ")}</p><h1>{movie.title}</h1>
        <p className="muted">{movie.duration} min · {movie.language} {movie.ageRating && <span className="age">{movie.ageRating}</span>}{movie.releaseDate && " · " + new Date(movie.releaseDate).getFullYear()}</p>
        <a href="#reviews" className="detail-rating"><AudienceRating average={movie.averageRating} count={movie.reviewCount} /> <span className="text-link small-text">Read reviews →</span></a>
        <p className="description">{movie.description}</p>
        {movie.cast?.length > 0 && <div className="cast"><strong>{demoPoster(movie.title) ? "Fictional demo cast" : "Cast"}</strong><div className="chips">{movie.cast.map((person, i) => <span className="chip" key={i}>{person}</span>)}</div></div>}
        <div className="hero-actions"><a href="#showtimes" className="button">Find showtimes</a><Trailer key={movie._id} movie={movie} /></div>
      </div></div>
      <section id="showtimes" className="section">
        <div className="section-head"><div><h2>Compare showtimes</h2></div><p className="muted small-text">All times in Cairo</p></div>
        {days.length > 0 && <div className="date-strip" aria-label="Screening dates">
          <button type="button" className={date === "" ? "date-option active" : "date-option"} onClick={() => setDate("")} aria-pressed={date === ""}>All dates</button>
          {days.map(day => <button key={day} type="button" aria-pressed={date === day} className={date === day ? "date-option active" : "date-option"} onClick={() => setDate(day)}>{dateLabel(day)}</button>)}
        </div>}
        <div className="filters catalog-filters"><label>City<select value={city} onChange={e => { setCity(e.target.value); setCinema(""); setDate(""); }}><option value="">All cities</option>{[...new Set(showtimes.map(s => s.cinema.city))].sort().map(item => <option key={item}>{item}</option>)}</select></label>
          <label>Cinema<select value={cinema} onChange={e => { setCinema(e.target.value); setDate(""); }}><option value="">All cinemas</option>{options.filter(c => !city || c.city === city).map(item => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label>
          <label>Sort<select value={sort} onChange={e => setSort(e.target.value)}><option value="time">Date & time</option><option value="price">Lowest price</option></select></label></div>
        {!filtered.length && <div className="notice">{showtimes.length ? <>No showtimes match these filters. <button className="secondary small" onClick={clearFilters}>Clear filters</button></> : "No upcoming screenings are scheduled. Please check back later."}</div>}
        <div className="showtime-list">{filtered.map(showtime => {
          const available = showtime.seats.filter(s => s.status === "available").length;
          return <article className="panel showtime-row" key={showtime._id}>
            <div><h3>{showtime.cinema.name}</h3><span className="muted">{showtime.cinema.city} · {dateLabel(showtime.date)}</span></div><div><strong className="showtime-hour">{showtime.startTime}</strong><p className="muted small-text">{available} {available === 1 ? "seat" : "seats"} left</p></div><strong>{money(showtime.ticketPrice)}</strong>{available ? <Link className="button" to={"/showtimes/" + showtime._id + "/book"}>Select seats</Link> : <span className="status canceled">Sold out</span>}
          </article>;
        })}</div>
      </section>
      <Reviews key={movie._id} movieId={movie._id} onSummaryChange={summary => setMovie(prev => prev?._id === id ? ({ ...prev, averageRating: summary.average, reviewCount: summary.count }) : prev)} />
    </>}
  </section>;
}
