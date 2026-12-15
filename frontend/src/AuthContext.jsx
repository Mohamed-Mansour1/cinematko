import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("cinematko-token")));

  function logout() {
    localStorage.removeItem("cinematko-token");
    setUser(null);
  }
  useEffect(() => {
    window.addEventListener("cinematko-logout", logout);
    if (localStorage.getItem("cinematko-token")) {
      api("/auth/me").then(setUser).catch(logout).finally(() => setLoading(false));
    }
    return () => window.removeEventListener("cinematko-logout", logout);
  }, []);

  async function authenticate(mode, fields) {
    const data = await api("/auth/" + mode, { method: "POST", body: fields });
    localStorage.setItem("cinematko-token", data.token);
    setUser(data.user);
    return data.user;
  }
  return <AuthContext.Provider value={{ user, loading, authenticate, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  return useContext(AuthContext);
}
