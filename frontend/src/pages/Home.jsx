import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import MovieCard from "../components/MovieCard";
import Status from "../components/Status";

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/movies").then(setMovies).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);
  const genres = [...new Set(movies.flatMap(movie => movie.genre || []))].sort();
  const filtered = movies.filter(movie => movie.title.toLowerCase().includes(search.toLowerCase()) && (!genre || movie.genre.includes(genre)));
  return <>
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow">YOUR NEXT MOVIE NIGHT</p>
        <h1 id="project-name">Cinematko</h1>
        <p className="hero-tagline">Every cinema. Every movie.<br />One platform.</p>
        <p>Discover films, compare showtimes across Egypt, and choose your favorite seats.</p>
        <a className="button" href="#movies">Explore movies <span aria-hidden="true">↓</span></a>
      </div>
      <div className="hero-graphic" aria-hidden="true"><div className="screen-glow"></div><div className="ticket-shape"><span>CK</span><strong>ADMIT<br/>ONE</strong><i></i></div></div>
    </section>
    <section id="movies" className="section">
      <div className="section-head"><div><p className="eyebrow">FIND YOUR FILM</p><h2>Explore movies</h2></div><Link to="/cinemas" className="text-link">Browse cinemas →</Link></div>
      <div className="filters">
        <label>Search movies<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by movie title" /></label>
        <label>Genre<select value={genre} onChange={e => setGenre(e.target.value)}><option value="">All genres</option>{genres.map(item => <option key={item}>{item}</option>)}</select></label>
      </div>
      <Status loading={loading} error={error} />
      {!loading && !error && !filtered.length && <div className="empty"><h3>{movies.length ? "No matching movies" : "No movies in the catalog yet"}</h3><p>{movies.length ? "Try a different search or genre." : "An administrator can add movies, or you can load the demonstration catalog."}</p></div>}
      <div className="movie-grid">{filtered.map(movie => <MovieCard key={movie._id} movie={movie} />)}</div>
    </section>
  </>;
}
