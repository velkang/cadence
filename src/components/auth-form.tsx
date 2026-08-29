"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      if (mode === "signup") {
        const res = await authClient.signUp.email({
          email: email.trim().toLowerCase(),
          password,
          name: name.trim() || email.trim().split("@")[0],
        });
        if (res.error) {
          setError(res.error.message ?? "Could not create account.");
          return;
        }
      } else {
        const res = await authClient.signIn.email({
          email: email.trim().toLowerCase(),
          password,
        });
        if (res.error) {
          setError(res.error.message ?? "Could not sign in.");
          return;
        }
      }
      router.replace("/");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <fieldset>
        <legend className="label-mono mb-3 text-ink-2">
          {mode === "signin" ? "Returning Member" : "New Account"}
        </legend>
        <div className="flex border border-hairline-strong">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
              }}
              aria-pressed={mode === m}
              className={`press label-mono flex-1 px-3 py-2.5 ${
                mode === m ? "!bg-ink !text-paper" : "bg-card text-ink-2"
              }`}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
      </fieldset>

      {mode === "signup" && (
        <fieldset>
          <label htmlFor="auth-name" className="label-mono block text-ink-2">
            Name
          </label>
          <input
            id="auth-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="optional"
            className="mt-2 w-full border border-hairline-strong bg-card px-3 py-2.5 text-base md:text-sm placeholder:text-ink-2"
          />
        </fieldset>
      )}

      <fieldset>
        <label htmlFor="auth-email" className="label-mono block text-ink-2">
          Email
        </label>
        <input
          id="auth-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="tnum mt-2 w-full border border-hairline-strong bg-card px-3 py-2.5 text-base md:text-sm placeholder:text-ink-2"
        />
      </fieldset>

      <fieldset>
        <label htmlFor="auth-password" className="label-mono block text-ink-2">
          Password
        </label>
        <input
          id="auth-password"
          type="password"
          required
          minLength={10}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === "signup" ? "10+ characters" : ""}
          className="mt-2 w-full border border-hairline-strong bg-card px-3 py-2.5 text-base md:text-sm placeholder:text-ink-2"
        />
      </fieldset>

      {error && (
        <p role="alert" className="font-mono text-xs text-signal">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="press w-full border border-ink bg-signal px-5 py-4 font-mono text-sm font-semibold uppercase tracking-[0.09em] text-paper disabled:opacity-60"
      >
        {pending
          ? "Checking…"
          : mode === "signin"
            ? "Sign In"
            : "Create Account"}
      </button>

      <p className="label-mono text-center leading-relaxed text-ink-2">
        One account · structured 28-day blocks · progress saved
      </p>
    </form>
  );
}
