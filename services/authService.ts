// /services/authService.ts
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export const authService = {
  async register(email: string, password: string, full_name = "") {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, full_name }),
    });
    if (!res.ok) throw new Error("Register failed");
    return await res.json();
  },

  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Login failed");
    }
    const data = await res.json();
    // store token in localStorage
    localStorage.setItem("rag_token", data.access_token);
    return data;
  },

  logout() {
    localStorage.removeItem("rag_token");
  },

  getToken() {
    return localStorage.getItem("rag_token");
  },

  isLoggedIn() {
    return !!localStorage.getItem("rag_token");
  },
};
