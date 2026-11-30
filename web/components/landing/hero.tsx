"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createLink } from "@/lib/api";
import { clearAuth, getToken } from "@/lib/auth";
import { formatDate, normalizeUrl } from "@/lib/format";
import type { LinkItem } from "@/lib/types";
import { CheckIcon } from "@/components/icons";

const SAMPLE = {
  shortUrl: "localhost:5000/pR7mZt",
  clicks: 128,
  expiresAt: "2026-12-31T23:59:00Z",
};

export function LandingHero() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<LinkItem | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalized = normalizeUrl(url);
    if (!normalized) {
      setError("Enter a valid URL, like https://example.com/page");
      return;
    }

    if (!getToken()) {
      router.push(`/register?url=${encodeURIComponent(normalized)}`);
      return;
    }

    setLoading(true);

    try {
      const link = await createLink({ original_url: normalized });
      setCreated(link);
      setUrl("");
    } catch (err) {
      if (err instanceof Error && "status" in err && err.status === 401) {
        clearAuth();
        router.push("/login?next=/%23shorten");
        return;
      }

      setError(
        err instanceof Error ? err.message : "Could not shorten that link.",
      );
    } finally {
      setLoading(false);
    }
  }

  const shortUrl = created?.short_url ?? SAMPLE.shortUrl;
  const clicks = created?.clicks ?? SAMPLE.clicks;
  const expires = created ? formatDate(created.expires_at) : "31 Dec 2026";

  return (
    <section className="mx-auto grid w-full max-w-[1260px] items-center gap-14 px-6 pb-20 pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:px-10 lg:pb-28 lg:pt-24">
      <div>
        <span className="inline-flex items-center rounded-full bg-[#ECECFF] px-3.5 py-1.5 text-[13px] font-medium text-link">
          Free · open source
        </span>

        <h1 className="mt-6 text-[52px] font-bold leading-[1.03] tracking-[-0.045em] text-ink sm:text-[64px] lg:text-[70px]">
          Long links in.
          <br />
          Short links out.
        </h1>

        <p className="mt-6 max-w-[540px] text-[18px] leading-8 text-muted">
          Turn messy URLs into tidy short links, see how many times each one is
          clicked, and pause or expire them whenever you want.
        </p>

        <form
          id="shorten"
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="landing-url" className="sr-only">
            Paste a long URL
          </label>
          <input
            id="landing-url"
            type="text"
            inputMode="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="Paste a long URL..."
            className={`h-14 min-w-0 flex-1 rounded-[10px] border bg-surface px-5 text-[17px] text-ink outline-none transition placeholder:text-[#93938d] focus:border-accent focus:ring-4 focus:ring-accent/10 ${
              error ? "border-danger-ink" : "border-line"
            }`}
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-14 shrink-0 items-center justify-center rounded-lg bg-accent px-7 text-[16px] font-semibold text-white transition hover:bg-accent-hover focus-ring disabled:cursor-not-allowed disabled:opacity-70 sm:w-[158px]"
          >
            {loading ? "Shortening..." : "Shorten it"}
          </button>
        </form>

        {error ? (
          <p className="mt-3 text-sm text-danger-ink" role="alert">
            {error}
          </p>
        ) : (
          <p className="mt-4 text-[13px] text-muted-soft">
            Free account required to keep and track your links.
          </p>
        )}
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(18,18,18,0.03)]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-soft">
            Before
          </p>
          <p className="mt-2 break-all font-mono text-[14px] leading-6 text-muted">
            https://www.example.com/blog/2026/how-we-built-our-api?utm_source=newsletter&amp;utm_medium=email
          </p>
        </div>

        <div className="rounded-2xl bg-ink p-5 text-white shadow-[0_18px_40px_rgba(18,18,18,0.16)]">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
              After
            </p>
            {created ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/60">
                <CheckIcon size={13} className="text-[#7BE3A2]" />
                Link created
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="min-w-0 break-all font-mono text-[17px] font-medium text-white">
              {shortUrl.replace(/^https?:\/\//, "")}
            </p>
            <span className="inline-flex shrink-0 items-center rounded-full bg-success px-3 py-1 text-[12px] font-semibold text-success-ink">
              Active
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/55">
            <span>
              <strong className="font-semibold text-white">{clicks}</strong>{" "}
              clicks
            </span>
            <span>Expires {expires}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
