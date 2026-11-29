"use client";
import { useState } from "react";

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
        // Server-side middleware also only serves same-site paths; this guards the client redirect.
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
    <main className="wrap login">
      <form className="controls loginbox" onSubmit={submit}>
        <h1>WorldLens</h1>
        <p>Sign in to continue.</p>
        <label className="field">Username
          <input name="username" type="text" autoComplete="username" required autoFocus />
        </label>
        <label className="field">Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <div aria-live="polite">{error && <div className="error" role="alert">{error}</div>}</div>
        <button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
