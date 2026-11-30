"use client";

import { useEffect, useState } from "react";
import { ApiError, createLink } from "@/lib/api";
import { fromDateTimeLocal, normalizeUrl } from "@/lib/format";
import type { LinkItem } from "@/lib/types";
import { CheckIcon, ClockIcon } from "@/components/icons";
import { CopyButton } from "@/components/dashboard/copy-button";

type ShortenCardProps = {
  initialUrl?: string;
  onCreated: (link: LinkItem) => void;
  onUnauthorized: () => void;
};

export function ShortenCard({
  initialUrl = "",
  onCreated,
  onUnauthorized,
}: ShortenCardProps) {
  const [url, setUrl] = useState(initialUrl);
  const [expiry, setExpiry] = useState("");
  const [created, setCreated] = useState<LinkItem | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialUrl) setUrl(initialUrl);
  }, [initialUrl]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalized = normalizeUrl(url);
    if (!normalized) {
      setError("Enter a valid URL, like https://example.com/page");
      return;
    }

    setLoading(true);

    try {
      const link = await createLink({
        original_url: normalized,
        expires_at: fromDateTimeLocal(expiry),
      });

      setCreated(link);
      setUrl("");
      setExpiry("");
      onCreated(link);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }

      setError(err instanceof Error ? err.message : "Could not shorten the link.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl bg-ink p-6 text-white sm:p-8">
      <h1 className="text-[30px] font-bold tracking-[-0.035em] sm:text-[34px]">
        Shorten a link
      </h1>
      <p className="mt-2 max-w-[560px] text-[15px] leading-6 text-white/55">
        Paste a long URL. You can set an expiry date and pause it later.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-3 md:grid-cols-[minmax(0,1fr)_250px_140px]"
      >
        <div className="min-w-0">
          <label htmlFor="new-url" className="sr-only">
            Long URL
          </label>
          <input
            id="new-url"
            type="text"
            inputMode="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://www.example.com/very/long/path?utm_source=..."
            className="h-14 w-full rounded-[10px] border border-[#2c2c2c] bg-[#1b1b1b] px-4 text-[15px] text-white outline-none transition placeholder:text-white/35 focus:border-accent focus:ring-4 focus:ring-accent/20"
          />
        </div>

        <div className="relative min-w-0">
          <label htmlFor="new-expiry" className="sr-only">
            Expiry date (optional)
          </label>
          <ClockIcon
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40 md:hidden"
          />
          <input
            id="new-expiry"
            type="datetime-local"
            value={expiry}
            onChange={(event) => setExpiry(event.target.value)}
            className={`peer dark-datetime h-14 w-full rounded-[10px] border border-[#2c2c2c] bg-[#1b1b1b] px-4 text-[15px] text-white outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/20 md:pl-4 ${
              expiry ? "" : "is-empty pl-11"
            }`}
          />
          {!expiry ? (
            <span className="pointer-events-none absolute left-11 top-1/2 -translate-y-1/2 text-[15px] text-white/35 peer-focus:hidden md:left-4">
              No expiry
            </span>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-14 items-center justify-center rounded-lg bg-accent px-6 text-[15px] font-semibold text-white transition hover:bg-accent-hover focus-ring disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Shortening..." : "Shorten"}
        </button>
      </form>

      {error ? (
        <p className="mt-4 text-[14px] text-[#ff9d94]" role="alert">
          {error}
        </p>
      ) : null}

      {created ? (
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-[#1b1b1b] px-4 py-3">
          <CheckIcon size={18} className="shrink-0 text-[#7be3a2]" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-[14px] font-medium text-white">
              {created.short_url}
            </p>
            <p className="mt-0.5 text-[11px] text-white/40 sm:hidden">
              Created just now
            </p>
          </div>
          <span className="hidden shrink-0 text-[12px] text-white/40 sm:inline">
            Created just now
          </span>
          <CopyButton value={created.short_url} variant="light" />
        </div>
      ) : null}
    </section>
  );
}
