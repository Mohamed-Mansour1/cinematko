import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { api } from "../api";
import Status from "./Status";

export default function Reviews({ movieId }) {
  const { user } = useAuth();
  const location = useLocation();
  const [result, setResult] = useState({ reviews: [], average: null, count: 0 });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    try { setResult(await api("/reviews/movie/" + movieId)); }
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
  return <section className="section reviews">
    <div className="section-head"><div><p className="eyebrow">AUDIENCE VOICES</p><h2>Ratings & reviews</h2></div>
      <div className="score"><span className="gold">★</span> <strong>{result.average === null ? "—" : result.average.toFixed(1)}</strong><span className="muted"> / 5 · {result.count} reviews</span></div>
    </div>
    {user ? <form className="panel form review-form" onSubmit={submit}>
      <h3>{editing ? "Edit your review" : "Share your experience"}</h3>
      <fieldset><legend>Your rating</legend><div className="stars">{[1, 2, 3, 4, 5].map(value =>
        <label key={value} className={value <= rating ? "selected" : ""}><input type="radio" name="rating" value={value} required checked={rating === value} onChange={() => setRating(value)} /><span aria-hidden="true">★</span><span className="sr-only">{value} star{value !== 1 ? "s" : ""}</span></label>
      )}</div></fieldset>
      <label>Your review<textarea value={comment} onChange={e => setComment(e.target.value)} required maxLength={1000} rows={4} placeholder="What did you think of the movie?" /></label>
      <div className="row-between"><small className="muted">{comment.length}/1000</small><div className="actions">{editing && <button type="button" className="secondary" onClick={reset}>Cancel edit</button>}<button disabled={busy || rating === 0}>{busy ? "Saving…" : editing ? "Save changes" : "Publish review"}</button></div></div>
    </form> : <p className="notice"><Link className="text-link" to="/login" state={{ from: location.pathname }}>Log in</Link> to rate this movie and write a review.</p>}
    <Status loading={loading} error={error} />
    {message && <p role="status" className="notice success">{message}</p>}
    {!loading && result.count === 0 && <p className="notice">No reviews yet. Be the first to share your opinion.</p>}
    <div className="review-list">{result.reviews.map(review => <article className="panel review-card" key={review._id}>
      <div className="row-between"><div><strong>{review.user?.name || "Former user"}</strong><p className="muted small-text">{new Date(review.createdAt).toLocaleDateString()}</p></div><span className="gold" aria-label={review.rating + " out of 5"}>{"★".repeat(review.rating)}<span className="muted">{"★".repeat(5 - review.rating)}</span></span></div>
      <p className="review-comment">{review.comment}</p>
      {user?._id === review.user?._id && <div className="actions"><button type="button" className="secondary small" disabled={busy} onClick={() => { setEditing(review._id); setRating(review.rating); setComment(review.comment); setMessage(""); document.querySelector(".review-form")?.scrollIntoView({ behavior: "smooth" }); }}>Edit</button><button type="button" className="danger small" disabled={busy} onClick={() => remove(review._id)}>Delete</button></div>}
    </article>)}</div>
  </section>;
}
