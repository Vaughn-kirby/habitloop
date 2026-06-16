"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-client";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");

  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setStatus("error");
      setErrorMsg(error.message);
    } else {
      setStatus("sent");
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bone px-6">
      <Link
        href="/"
        className="absolute left-6 top-6 font-display text-lg font-medium text-charcoal"
      >
        habit<span className="text-ember">loop</span>
      </Link>

      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl font-medium text-charcoal">
          {status === "sent" ? "Check your inbox" : "Sign in"}
        </h1>

        {status === "sent" ? (
          <p className="mt-3 text-sm text-slate">
            We sent a sign-in link to <strong>{email}</strong>. Open it on
            this device to get into your habits.
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm text-slate">
              No password to remember. We'll email you a link.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-hairline bg-white px-4 py-3 text-charcoal placeholder:text-slate/50 focus:border-charcoal/40"
              />
              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full rounded-lg bg-charcoal py-3 font-medium text-bone transition hover:bg-charcoal/85 disabled:opacity-50"
              >
                {status === "sending" ? "Sending…" : "Send sign-in link"}
              </button>
              {status === "error" && (
                <p className="text-sm text-ember">{errorMsg}</p>
              )}
            </form>
          </>
        )}
      </div>
    </main>
  );
}
