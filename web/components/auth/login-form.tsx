"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginUser } from "@/lib/api";
import { setAuth } from "@/lib/auth";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [next, setNext] = useState("/dashboard");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const target = params.get("next");

    if (target && target.startsWith("/")) {
      setNext(target);
    }
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await loginUser({ email: email.trim(), password });
      setAuth(result.token, result.user);
      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not log you in. Try again.",
      );
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-[40px] font-bold leading-tight tracking-[-0.04em] text-ink">
        Welcome back
      </h1>
      <p className="mt-2 text-[17px] text-muted">
        Log in to manage your short links.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-[16px] font-semibold text-ink"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="h-14 w-full rounded-[10px] border border-line bg-surface px-4 text-[16px] text-ink outline-none transition placeholder:text-[#93938d] focus:border-accent focus:ring-4 focus:ring-accent/10"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-[16px] font-semibold text-ink"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            aria-invalid={Boolean(error)}
            className={`h-14 w-full rounded-[10px] border bg-surface px-4 text-[16px] text-ink outline-none transition placeholder:text-[#93938d] focus:ring-4 focus:ring-accent/10 ${
              error
                ? "border-danger-ink focus:border-danger-ink"
                : "border-line focus:border-accent"
            }`}
          />
          {error ? (
            <p className="mt-2 text-[15px] text-danger-ink" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-14 w-full items-center justify-center rounded-lg bg-accent text-[17px] font-semibold text-white transition hover:bg-accent-hover focus-ring disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-[15px] text-muted">
        No account yet?{" "}
        <Link
          href={next !== "/dashboard" ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="font-medium text-link underline underline-offset-2"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
