export default function Status({ loading, error }) {
  return <>{loading && <p className="notice" role="status">Loading…</p>}{error && <p className="notice error" role="alert">{error}</p>}</>;
}
