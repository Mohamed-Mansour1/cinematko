import { useEffect, useState } from "react";
import { api } from "../api";
import Status from "../components/Status";
import { dateLabel, money } from "../format";

const initial = {
  movies: { title: "", description: "", genre: "", duration: "", language: "", ageRating: "", releaseDate: "", posterUrl: "", cast: "", trailerUrl: "" },
  cinemas: { name: "", city: "", address: "", facilities: "", imageUrl: "" },
  showtimes: { movie: "", cinema: "", date: "", startTime: "", ticketPrice: "", rows: "6", columns: "8" }
};
const labels = {
  title: "Movie title", description: "Description", genre: "Genres (comma separated)", duration: "Duration (minutes)", language: "Language", ageRating: "Age rating", releaseDate: "Release date", posterUrl: "Poster image URL", cast: "Cast (comma separated)", trailerUrl: "Trailer video or page URL",
  name: "Cinema name", city: "City", address: "Address", facilities: "Facilities (comma separated)", imageUrl: "Cinema photo URL",
  movie: "Movie", cinema: "Cinema", date: "Screening date", startTime: "Start time (Cairo)", ticketPrice: "Ticket price (EGP)", rows: "Seat rows (1–15)", columns: "Seats per row (1–20)"
};
const singular = { movies: "movie", cinemas: "cinema", showtimes: "showtime" };
const split = value => value.split(",").map(s => s.trim()).filter(Boolean);

export default function Admin() {
  const [tab, setTab] = useState("movies");
  const [data, setData] = useState({ movies: [], cinemas: [], showtimes: [] });
  const [form, setForm] = useState({ ...initial.movies });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function load() {
    try {
      const [movies, cinemas, showtimes] = await Promise.all(["movies", "cinemas", "showtimes"].map(type => api("/admin/" + type)));
      setData({ movies, cinemas, showtimes });
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  function switchTab(type) {
    setTab(type); setEditing(null); setForm({ ...initial[type] }); setError(""); setMessage("");
  }
  function edit(item) {
    setEditing(item._id); setMessage(""); setError("");
    if (tab === "movies") setForm({ title: item.title, description: item.description, genre: item.genre.join(", "), duration: item.duration, language: item.language, ageRating: item.ageRating || "", releaseDate: item.releaseDate?.slice(0, 10) || "", posterUrl: item.posterUrl || "", cast: (item.cast || []).join(", "), trailerUrl: item.trailerUrl || "" });
    if (tab === "cinemas") setForm({ name: item.name, city: item.city, address: item.address, facilities: item.facilities.join(", "), imageUrl: item.imageUrl || "" });
    if (tab === "showtimes") {
      const rows = new Set(item.seats.map(s => s.seatNumber.replace(/\d+$/, ""))).size;
      setForm({ movie: item.movie._id, cinema: item.cinema._id, date: item.date.slice(0, 10), startTime: item.startTime, ticketPrice: item.ticketPrice, rows, columns: item.seats.length / rows });
    }
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const body = { ...form };
    if (tab === "movies") { body.genre = split(body.genre); body.cast = split(body.cast); body.duration = Number(body.duration); }
    if (tab === "cinemas") body.facilities = split(body.facilities);
    if (tab === "showtimes") { body.ticketPrice = Number(body.ticketPrice); body.rows = Number(body.rows); body.columns = Number(body.columns); }
    try {
      await api("/admin/" + tab + (editing ? "/" + editing : ""), { method: editing ? "PUT" : "POST", body });
      setMessage(editing ? "Changes saved." : "New " + singular[tab] + " created.");
      setEditing(null); setForm({ ...initial[tab] }); await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this " + singular[tab] + "?")) return;
    setBusy(true); setError(""); setMessage("");
    try {
      await api("/admin/" + tab + "/" + id, { method: "DELETE" });
      setMessage("Deleted successfully.");
      if (editing === id) { setEditing(null); setForm({ ...initial[tab] }); }
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  const optional = ["genre", "ageRating", "releaseDate", "posterUrl", "cast", "trailerUrl", "facilities", "imageUrl"];
  function field(key) {
    const change = e => setForm({ ...form, [key]: e.target.value });
    const common = { name: key, value: form[key], onChange: change, required: !optional.includes(key) };
    if (key === "description") return <textarea {...common} rows={3} />;
    if (key === "movie" || key === "cinema") return <select {...common}><option value="">Select {key}</option>{data[key === "movie" ? "movies" : "cinemas"].map(item => <option value={item._id} key={item._id}>{item.title || item.name}</option>)}</select>;
    const numeric = ["duration", "ticketPrice", "rows", "columns"].includes(key);
    const type = numeric ? "number" : ["date", "releaseDate"].includes(key) ? "date" : key === "startTime" ? "time" : ["posterUrl", "trailerUrl", "imageUrl"].includes(key) ? "url" : "text";
    return <input {...common} type={type} {...(numeric ? { min: key === "ticketPrice" ? 0 : 1, step: key === "ticketPrice" ? "0.01" : "1", max: key === "rows" ? 15 : key === "columns" ? 20 : undefined } : {})} />;
  }

  return <section className="section admin">
    <p className="eyebrow">MANAGEMENT</p><h1>Admin dashboard</h1>
    <div className="tabs" role="group" aria-label="Manage catalog">{Object.keys(initial).map(type => <button type="button" disabled={busy} key={type} className={tab === type ? "tab active" : "tab"} onClick={() => switchTab(type)}>{type[0].toUpperCase() + type.slice(1)} ({data[type].length})</button>)}</div>
    <Status loading={loading} error={error} />
    {message && <p className="notice success" role="status">{message}</p>}
    <div className="admin-layout">
      <form className="panel form" onSubmit={save}>
        <h2>{editing ? "Edit" : "Add"} {singular[tab]}</h2>
        {Object.keys(initial[tab]).map(key => <label key={key}>{labels[key]}{field(key)}</label>)}
        <div className="actions">{editing && <button type="button" className="secondary" disabled={busy} onClick={() => switchTab(tab)}>Cancel</button>}<button disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create " + singular[tab]}</button></div>
      </form>
      <div className="admin-list">
        {!loading && !data[tab].length && <p className="notice">No {tab} yet. Add one using the form.</p>}
        {data[tab].map(item => <article className="panel" key={item._id}>
          {tab === "movies" && <><h3>{item.title}</h3><p className="muted">{item.genre.join(", ")} · {item.duration} min · {item.language}</p></>}
          {tab === "cinemas" && <><h3>{item.name}</h3><p className="muted">{item.city} · {item.address}</p></>}
          {tab === "showtimes" && <><h3>{item.movie?.title || "Movie"} · {item.cinema?.name || "Cinema"}</h3><p className="muted">{dateLabel(item.date)} at {item.startTime} · {money(item.ticketPrice)} · {item.seats.length} seats</p><p className="small-text muted">{item.seats.filter(s => s.status === "reserved").length} reserved</p></>}
          <div className="actions"><button type="button" disabled={busy} className="secondary small" onClick={() => edit(item)}>Edit</button><button type="button" disabled={busy} className="danger small" onClick={() => remove(item._id)}>Delete</button></div>
        </article>)}
      </div>
    </div>
  </section>;
}
