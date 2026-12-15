import { Link } from "react-router-dom";

export function Poster({ movie }) {
  return <div className="poster">
    {movie.posterUrl ? <img src={movie.posterUrl} alt={movie.title + " poster"} onError={event => { event.currentTarget.style.display = "none"; }} /> : null}
    <span className="poster-fallback" aria-hidden="true">▶<strong>{movie.title}</strong></span>
  </div>;
}
export default function MovieCard({ movie }) {
  return <article className="movie-card">
    <Link to={"/movies/" + movie._id}><Poster movie={movie} /></Link>
    <div className="movie-card-body">
      <p className="muted small-text">{movie.genre?.join(" · ") || "Movie"} · {movie.duration} min</p>
      <h3><Link to={"/movies/" + movie._id}>{movie.title}</Link></h3>
      <p>{movie.language} {movie.ageRating && <span className="age">{movie.ageRating}</span>}</p>
      <Link className="button" to={"/movies/" + movie._id}>View details & showtimes <span aria-hidden="true">→</span></Link>
    </div>
  </article>;
}
