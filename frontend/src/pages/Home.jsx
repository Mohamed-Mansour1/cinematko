import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import MovieCard from "../components/MovieCard";
import Status from "../components/Status";

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [sort, setSort] = useState("title");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/movies").then(setMovies).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);
  const genres = [...new Set(movies.flatMap(movie => movie.genre || []))].sort();
  const filtered = movies.filter(movie => movie.title.toLowerCase().includes(search.toLowerCase().trim()) && (!genre || movie.genre?.includes(genre)));
  if (sort === "title") filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "rating") filtered.sort((a, b) => (b.averageRating ?? -1) - (a.averageRating ?? -1) || (b.reviewCount || 0) - (a.reviewCount || 0));
  if (sort === "duration") filtered.sort((a, b) => a.duration - b.duration);
  return <>
    <section className="hero">
      <div className="hero-content">
        <h1 id="project-name">Cinematko</h1>
        <p className="hero-tagline">Your next great<br />movie night.</p>
        <p className="hero-copy">Discover films, compare showtimes across Egypt, and book the perfect seats.</p>
        <div className="hero-actions">
          <a className="button" href="#movies">Explore movies <span aria-hidden="true">↓</span></a>
          <Link className="secondary button" to="/cinemas">Find cinemas</Link>
        </div>
      </div>
    </section>
    <section id="movies" className="section movie-catalog">
      <div className="section-head">
        <div><h2>Explore movies</h2>{!loading && !error && <p className="catalog-count muted">{filtered.length} {filtered.length === 1 ? "movie" : "movies"} available in the catalog</p>}</div>
        <Link to="/cinemas" className="text-link">Browse cinemas →</Link>
      </div>
      <div className="filters catalog-filters">
        <label>Search movies<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by movie title" /></label>
        <label>Genre<select value={genre} onChange={e => setGenre(e.target.value)}><option value="">All genres</option>{genres.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Sort by<select value={sort} onChange={e => setSort(e.target.value)}><option value="title">Title A–Z</option><option value="rating">Highest rated</option><option value="duration">Shortest duration</option></select></label>
      </div>
      <Status loading={loading} error={error} />
      {!loading && !error && !filtered.length && <div className="empty"><h3>{movies.length ? "No matching movies" : "No movies in the catalog yet"}</h3><p>{movies.length ? "Try a different search or genre." : "An administrator can add movies, or you can load the demonstration catalog."}</p>{movies.length > 0 && <button className="secondary" onClick={() => { setSearch(""); setGenre(""); setSort("title"); }}>Clear filters</button>}</div>}
      <div className="movie-grid">{filtered.map(movie => <MovieCard key={movie._id} movie={movie} />)}</div>
    </section>
  </>;
}
