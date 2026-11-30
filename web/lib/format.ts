import type { LinkItem, LinkStatus } from "@/lib/types";

export function isExpired(expiresAt: string | null | undefined) {
  if (!expiresAt) return false;

  const time = new Date(expiresAt).getTime();
  return Number.isFinite(time) && time <= Date.now();
}

export function linkStatus(link: LinkItem): LinkStatus {
  if (isExpired(link.expires_at)) return "expired";
  if (!link.is_active) return "paused";
  return "active";
}

export function formatDate(expiresAt: string | null | undefined) {
  if (!expiresAt) return "Never";

  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return "Never";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function toDateTimeLocal(iso: string | null | undefined) {
  if (!iso) return "";

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (value: number) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocal(value: string) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString();
}

export function normalizeUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(value)
    ? value
    : `https://${value}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".") && url.hostname !== "localhost") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export function initials(username: string) {
  const parts = username.trim().split(/[\s._-]+/).filter(Boolean);

  if (parts.length === 0) return "?";

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function shortPath(shortUrl: string) {
  try {
    const url = new URL(shortUrl);
    return url.pathname;
  } catch {
    return shortUrl;
  }
}
