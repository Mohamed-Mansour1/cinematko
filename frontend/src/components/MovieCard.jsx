import { useState } from "react";
import { Link } from "react-router-dom";
import { demoPoster, webUrl } from "../demoArtwork";

export function Poster({ movie }) {
  const localArtwork = demoPoster(movie.title);
  const [failedUrl, setFailedUrl] = useState(null);
  const externalUrl = webUrl(movie.posterUrl);
  const url = externalUrl && externalUrl !== failedUrl ? externalUrl : localArtwork;
  return <div className="poster">
    {url && <img key={url} src={url} alt={movie.title + " poster"} loading="lazy"
      onError={event => {
        if (url === externalUrl) setFailedUrl(url);
        else event.currentTarget.style.display = "none";
      }} />}
    <span className="poster-fallback" aria-hidden="true">▶<strong>{movie.title}</strong></span>
  </div>;
}
export function AudienceRating({ average, count = 0 }) {
  return <span className="audience-rating">
    <span className="gold" aria-hidden="true">★</span>
    {Number.isFinite(average) ? <><strong>{average.toFixed(1)}</strong><span className="muted small-text"> / 5 ({count})</span></> : <span className="muted small-text">Not rated yet</span>}
  </span>;
}
export default function MovieCard({ movie }) {
  const detailsUrl = "/movies/" + movie._id;
  return <article className="movie-card">
    <Link className="poster-link" to={detailsUrl} aria-label={"View " + movie.title}>
      <Poster movie={movie} />
      {movie.ageRating && <span className="poster-age">{movie.ageRating}</span>}
    </Link>
    <div className="movie-card-body">
      <AudienceRating average={movie.averageRating} count={movie.reviewCount} />
      <h3><Link to={detailsUrl}>{movie.title}</Link></h3>
      <p className="muted small-text movie-genre">{movie.genre?.join(" · ") || "Movie"}</p>
      <p className="movie-meta"><span>{movie.duration} min</span><span>{movie.language}</span></p>
      <Link className="button" to={detailsUrl}>View showtimes <span aria-hidden="true">→</span></Link>
    </div>
  </article>;
}
