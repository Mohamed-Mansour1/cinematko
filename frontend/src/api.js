// One helper used by every page. The backend receives JSON and a JWT when logged in.
export async function api(path, options = {}) {
  const token = localStorage.getItem("cinematko-token");
  const response = await fetch("/api" + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...options.headers
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {})
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith("/auth/login")) {
      localStorage.removeItem("cinematko-token");
      window.dispatchEvent(new Event("cinematko-logout"));
    }
    throw new Error(result.message || "Could not connect to Cinematko.");
  }
  return result;
}
