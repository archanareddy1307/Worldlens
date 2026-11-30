"use client";
import { useState } from "react";
import Logo from "@/components/Logo";

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
      });
      if (res.ok) {
        const next = new URLSearchParams(window.location.search).get("next") || "/";
        const safe = next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/";
        window.location.replace(safe);
        return;
      }
      const json = await res.json().catch(() => ({}));
      setError(json.error || "Sign-in failed.");
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="brand"><Logo size={44} /><div><strong>WorldLens</strong><small>Sign in to continue</small></div></div>
        <label className="field">Username
          <input name="username" type="text" autoComplete="username" required autoFocus />
        </label>
        <label className="field">Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <div aria-live="polite">{error && <div className="error" role="alert">{error}</div>}</div>
        <button type="submit" className="primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
