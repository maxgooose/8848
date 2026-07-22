"use client";

import { useState } from "react";

type State = "idle" | "loading" | "done" | "error";

export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "loading") return;
    setState("loading");
    setMsg("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        already?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Something went wrong.");
      }
      setState("done");
      setMsg(
        data.already
          ? "You're already on the list — see you at the summit."
          : "You're on the list. See you at the summit.",
      );
    } catch (err) {
      setState("error");
      setMsg(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
    }
  }

  if (state === "done") {
    return (
      <div className="form-done" role="status">
        ✓ {msg}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="waitlist" noValidate>
      <input
        type="email"
        required
        inputMode="email"
        autoComplete="email"
        placeholder="you@email.com"
        aria-label="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button type="submit" disabled={state === "loading"}>
        {state === "loading" ? "Joining…" : "Join the waitlist"}
      </button>
      {state === "error" && (
        <p className="form-error" role="alert">
          {msg}
        </p>
      )}
    </form>
  );
}
