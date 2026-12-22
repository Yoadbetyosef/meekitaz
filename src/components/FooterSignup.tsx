"use client";
import { useState } from "react";
import { track } from "@/lib/pixel";

/** Footer email sign-up for offers and updates (2026-12-19). Posts to /api/subscribe. */
export default function FooterSignup() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "bad">("idle");
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    try {
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      setState(r.ok ? "done" : "bad"); if (r.ok) track("CompleteRegistration", { content_name: "Email sign-up" });
    } catch { setState("bad"); }
  };
  return (
    <form className="f3-sign" onSubmit={send} noValidate>
      <label htmlFor="f3-email">Offers and updates, first</label>
      {state === "done" ? <p className="f3-ok" role="status">You&rsquo;re on the list.</p> : (
        <div className="f3-field">
          <input id="f3-email" type="email" inputMode="email" autoComplete="email" placeholder="Your email" value={email} onChange={e => { setEmail(e.target.value); if (state === "bad") setState("idle"); }} required />
          <button type="submit" disabled={state === "busy"}>{state === "busy" ? "…" : "Sign up"} <span aria-hidden="true">&rarr;</span></button>
        </div>
      )}
      {state === "bad" && <p className="f3-err" role="alert">Please check the email address and try again.</p>}
      <small>By signing up you agree to get emails from Carat Reign. Unsubscribe any time.</small>
    </form>
  );
}
