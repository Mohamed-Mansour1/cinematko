import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { api } from "../api";
import Status from "./Status";

export default function Reviews({ movieId, onSummaryChange }) {
  const { user } = useAuth();
  const location = useLocation();
  const [result, setResult] = useState({ reviews: [], average: null, count: 0 });
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState("newest");
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    try { const data = await api("/reviews/movie/" + movieId); setResult(data); onSummaryChange?.(data); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [movieId]);

  function reset() { setRating(0); setComment(""); setEditing(null); }
  async function submit(event) {
    event.preventDefault();
    setError(""); setMessage(""); setBusy(true);
    try {
      await api(editing ? "/reviews/" + editing : "/reviews", {
        method: editing ? "PUT" : "POST", body: { movieId, rating, comment }
      });
      setMessage(editing ? "Review updated." : "Review published.");
      reset();
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this review?")) return;
    setError(""); setMessage(""); setBusy(true);
    try {
      await api("/reviews/" + id, { method: "DELETE" });
      if (editing === id) reset();
      setMessage("Review deleted.");
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  const ordered = [...result.reviews];
  if (sort === "highest") ordered.sort((a, b) => b.rating - a.rating);
  if (sort === "lowest") ordered.sort((a, b) => a.rating - b.rating);
  return <section id="reviews" className="section reviews">
    <div className="section-head"><div><h2>Ratings & reviews</h2></div></div>
    {!loading && !error && <div className="panel rating-overview">
      <div className="rating-number">
        <span className="muted small-text">Audience rating</span>
        <div><strong>{result.average === null ? "—" : result.average.toFixed(1)}</strong><span> / 5</span></div>
        <div className="rating-stars" aria-label={result.average === null ? "Not rated yet" : result.average.toFixed(1) + " out of 5"}><span aria-hidden="true">★★★★★</span><span className="rating-fill" aria-hidden="true" style={{width: ((result.average || 0) / 5 * 100) + "%"}}>★★★★★</span></div>
        <p className="muted small-text">{result.count} {result.count === 1 ? "review" : "reviews"}</p>
      </div>
      <div className="rating-breakdown">{[5, 4, 3, 2, 1].map(stars => {
        const count = result.reviews.filter(r => r.rating === stars).length;
        return <div key={stars} className="rating-bar-row"><span>{stars} ★</span><div className="rating-track"><div style={{width: (result.count ? count / result.count * 100 : 0) + "%"}} /></div><span className="muted">{count}</span></div>;
      })}</div>
    </div>}
    {user ? <form className="panel form review-form" onSubmit={submit}>
      <h3>{editing ? "Edit your review" : "Share your experience"}</h3>
      <fieldset><legend>Your rating</legend><div className="stars">{[1, 2, 3, 4, 5].map(value =>
        <label key={value} className={value <= rating ? "selected" : ""}><input type="radio" name="rating" value={value} required checked={rating === value} onChange={() => setRating(value)} /><span aria-hidden="true">★</span><span className="sr-only">{value} star{value !== 1 ? "s" : ""}</span></label>
      )}</div><span className="rating-selection muted small-text">{rating ? rating + " out of 5 stars" : "Select your rating"}</span></fieldset>
      <label>Your review<textarea value={comment} onChange={e => setComment(e.target.value)} required maxLength={1000} rows={4} placeholder="What did you think of the movie?" /></label>
      <div className="row-between"><small className="muted">{comment.length}/1000</small><div className="actions">{editing && <button type="button" className="secondary" onClick={reset}>Cancel edit</button>}<button disabled={busy || rating === 0}>{busy ? "Saving…" : editing ? "Save changes" : "Publish review"}</button></div></div>
    </form> : <p className="notice"><Link className="text-link" to="/login" state={{ from: location.pathname }}>Log in</Link> to rate this movie and write a review.</p>}
    <Status loading={loading} error={error} />
    {message && <p role="status" className="notice success">{message}</p>}
    {!loading && result.count === 0 && <p className="notice">No reviews yet. Be the first to share your opinion.</p>}
    {result.count > 0 && <div className="review-list-head"><h3>Audience reviews ({result.count})</h3><label>Sort reviews<select value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest first</option><option value="highest">Highest rating</option><option value="lowest">Lowest rating</option></select></label></div>}
    <div className="review-list">{ordered.map(review => <article className="panel review-card" key={review._id}>
      <div className="row-between"><div className="review-author"><span className="review-avatar" aria-hidden="true">{(review.user?.name || "?").trim().charAt(0).toUpperCase()}</span><div><strong>{review.user?.name || "Former user"}</strong><p className="muted small-text">{new Date(review.createdAt).toLocaleDateString()}</p></div></div><span className="gold" aria-label={review.rating + " out of 5"}>{"★".repeat(review.rating)}<span className="muted">{"★".repeat(5 - review.rating)}</span></span></div>
      <p className="review-comment">{review.comment}</p>
      {user?._id && user._id === review.user?._id && <div className="actions"><button type="button" className="secondary small" disabled={busy} onClick={() => { setEditing(review._id); setRating(review.rating); setComment(review.comment); setMessage(""); document.querySelector(".review-form")?.scrollIntoView({ behavior: "smooth" }); }}>Edit</button><button type="button" className="danger small" disabled={busy} onClick={() => remove(review._id)}>Delete</button></div>}
    </article>)}</div>
  </section>;
}
