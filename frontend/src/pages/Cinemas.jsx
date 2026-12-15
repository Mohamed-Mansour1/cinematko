import { useEffect, useState } from "react";
import { api } from "../api";
import Status from "../components/Status";

export default function Cinemas() {
  const [cinemas, setCinemas] = useState([]);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { api("/cinemas").then(setCinemas).catch(err => setError(err.message)).finally(() => setLoading(false)); }, []);
  return <section className="section">
    <div className="section-head"><div><p className="eyebrow">FIND A VENUE</p><h1>Cinemas</h1></div></div>
    <div className="filters"><label>City<select value={city} onChange={e => setCity(e.target.value)}><option value="">All cities</option>{[...new Set(cinemas.map(c => c.city))].sort().map(item => <option key={item}>{item}</option>)}</select></label></div>
    <Status loading={loading} error={error} />
    {!loading && !error && cinemas.length === 0 && <p className="notice">No cinemas have been added yet.</p>}
    <div className="cards">{cinemas.filter(c => !city || c.city === city).map(cinema => <article className="panel" key={cinema._id}><p className="eyebrow">{cinema.city}</p><h2>{cinema.name}</h2><p>{cinema.address}</p><div className="chips">{cinema.facilities?.map(item => <span className="chip" key={item}>{item}</span>)}</div></article>)}</div>
  </section>;
}
