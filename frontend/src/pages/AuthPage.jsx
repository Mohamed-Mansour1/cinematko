import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function AuthPage({ register = false }) {
  const [fields, setFields] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function change(event) {
    setFields({ ...fields, [event.target.name]: event.target.value });
  }
  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await authenticate(register ? "register" : "login", register ? fields : { email: fields.email, password: fields.password });
      navigate(location.state?.from || (user.role === "admin" ? "/admin" : "/"), { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <section className="auth-shell"><div className="panel auth-panel">
    <p className="eyebrow">CINEMATKO ACCOUNT</p>
    <h1>{register ? "Make it a movie night." : "Welcome back."}</h1>
    <p className="muted">{register ? "Create an account to book seats and share reviews." : "Log in to manage your cinema experience."}</p>
    <form className="form" onSubmit={submit}>
      {register && <label>Full name<input name="name" autoComplete="name" required maxLength={100} value={fields.name} onChange={change} /></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" required value={fields.email} onChange={change} /></label>
      <label>Password<input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} required minLength={register ? 6 : undefined} value={fields.password} onChange={change} /></label>
      {error && <p role="alert" className="notice error">{error}</p>}
      <button disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Log in"}</button>
    </form>
    <p className="muted">{register ? "Already have an account?" : "New to Cinematko?"} <Link to={register ? "/login" : "/register"} state={location.state} className="text-link">{register ? "Log in" : "Create account"}</Link></p>
  </div></section>;
}
