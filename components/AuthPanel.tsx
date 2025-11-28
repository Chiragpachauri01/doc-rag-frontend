"use client";

import { useState } from "react";
import { authService } from "@/services/authService";

export default function AuthPanel({
  onLogin,
}: {
  onLogin: (email: string | null) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      if (mode === "register") {
        await authService.register(email, password);
      }
      await authService.login(email, password);
      onLogin(email);
    } catch (err: any) {
      setError(err.message || "Auth error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div className="hidden sm:flex items-center gap-2 text-xs">
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email"
          className="rounded px-2 py-1 bg-slate-800 text-xs"
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="password"
          type="password"
          className="rounded px-2 py-1 bg-slate-800 text-xs"
        />
        <button onClick={() => setMode(mode === "login" ? "register" : "login")} className="text-[10px] px-2 py-1 border">
          {mode === "login" ? "Create account" : "Have account?"}
        </button>
        <button onClick={submit} className="text-[10px] px-2 py-1 bg-indigo-500 rounded">
          {loading ? "…" : mode === "login" ? "Login" : "Register"}
        </button>
      </div>
      <div className="sm:hidden">
        {/* Mobile: show simple login link */}
        <button className="text-xs" onClick={() => alert("Use desktop to login/register in this demo")}>
          Login
        </button>
      </div>
      {error && <div className="text-xs text-red-400">{error}</div>}
    </div>
  );
}
