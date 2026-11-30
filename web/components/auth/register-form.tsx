"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { loginUser, registerUser } from "@/lib/api";
import { setAuth } from "@/lib/auth";

export function RegisterForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingUrl, setPendingUrl] = useState("");
  const [next, setNext] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const target = params.get("next");
    const url = params.get("url");

    if (target && target.startsWith("/")) setNext(target);
    if (url) setPendingUrl(url);
  }, []);

  function validate() {
    if (username.trim().length < 3 || username.trim().length > 30) {
      return "Username must be 3–30 characters.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Enter a valid email address.";
    }

    if (password.length < 8) {
      return "Password must be at least 8 characters.";
    }

    return "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        username: username.trim(),
        email: email.trim(),
        password,
      });

      const result = await loginUser({
        email: email.trim(),
        password,
      });
      setAuth(result.token, result.user);

      if (next) {
        router.replace(next);
      } else if (pendingUrl) {
        router.replace(`/dashboard?url=${encodeURIComponent(pendingUrl)}`);
      } else {
        router.replace("/dashboard");
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create your account. Try again.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface via-bg to-primary overflow-x-hidden">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8 bg-white rounded-lg p-8 shadow-xl">
          <h1 className="text-[40px] font-bold leading-tight tracking-[-0.04em] text-ink">
            Create your account
          </h1>
          <p className="mt-2 text-[17px] text-muted">
            Free, takes ten seconds.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5 noValidate">
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-[16px] font-semibold text-ink"
              >
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                minLength={3}
                maxLength={30}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="aldzikra"
                className="h-14 w-full rounded-[10px] border border-line bg-surface px-4 text-[16px] text-ink outline-none transition-all duration-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              />
              <p className="mt-2 text-[14px] text-muted-soft">3–30 characters.</p>
            </div>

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
                className="h-14 w-full rounded-[10px] border border-line bg-surface px-4 text-[16px] text-ink outline-none transition-all duration-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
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
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="h-14 w-full rounded-[10px] border border-line bg-surface px-4 text-[16px] text-ink outline-none transition-all duration-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              />
              <p className="mt-2 text-[14px] text-muted-soft">
                At least 8 characters.
              </p>
            </div>

            {error ? (
              <p
                className="rounded-lg bg-red-100 px-4 py-3 text-[14px] text-red-800 rounded-xl animate-bounce"
                role="alert"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-lg bg-primary text-[17px] font-semibold text-white hover:bg-primary-hover hover:scale-105 focus:ring-4 focus:ring-primary/25 transition-all duration-300 transform origin-center"
              whileIn={{ opacity: 0 }}
              whileHover={{ scale: 1.03 }}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-[15px] text-muted">
            Already have an account?{" "}
            <Link
              href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
              className="font-medium text-link underline underline-offset-2"
            >
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}