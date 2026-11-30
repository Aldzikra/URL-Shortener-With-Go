"use client";

import { formatDate, linkStatus, shortPath } from "@/lib/format";
import type { LinkItem } from "@/lib/types";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/dashboard/copy-button";
import {
  LinkIcon,
  PencilIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/icons";

type LinkListProps = {
  links: LinkItem[];
  loading: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onEdit: (link: LinkItem, confirmDelete?: boolean) => void;
};

function ActionButtons({
  link,
  onEdit,
}: {
  link: LinkItem;
  onEdit: LinkListProps["onEdit"];
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      <CopyButton value={link.short_url} label="Copy short link" />
      <button
        type="button"
        onClick={() => onEdit(link)}
        title="Edit link"
        aria-label={`Edit ${link.short_code}`}
        className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-ground hover:text-ink focus-ring"
      >
        <PencilIcon size={17} />
      </button>
      <button
        type="button"
        onClick={() => onEdit(link, true)}
        title="Delete link"
        aria-label={`Delete ${link.short_code}`}
        className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-danger hover:text-danger-ink focus-ring"
      >
        <TrashIcon size={17} />
      </button>
    </div>
  );
}

export function LinkList({
  links,
  loading,
  query,
  onQueryChange,
  onEdit,
}: LinkListProps) {
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? links.filter(
        (link) =>
          link.original_url.toLowerCase().includes(normalizedQuery) ||
          link.short_code.toLowerCase().includes(normalizedQuery) ||
          link.short_url.toLowerCase().includes(normalizedQuery),
      )
    : links;

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <h2 className="text-[22px] font-bold tracking-[-0.025em] text-ink">
          Your links
        </h2>

        <div className="relative w-full sm:w-[280px]">
          <SearchIcon
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search links"
            aria-label="Search links"
            className="h-11 w-full rounded-lg border border-line bg-surface pl-10 pr-4 text-[14px] text-ink outline-none transition placeholder:text-[#93938d] focus:border-accent focus:ring-4 focus:ring-accent/10"
          />
        </div>
      </div>

      {loading ? (
        <div className="divide-y divide-line">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="flex items-center gap-5 px-6 py-5"
              aria-hidden="true"
            >
              <div className="h-4 w-36 animate-pulse rounded bg-line" />
              <div className="h-6 w-16 animate-pulse rounded-full bg-line" />
              <div className="ml-auto h-4 w-24 animate-pulse rounded bg-line" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-ground text-muted-soft">
            <LinkIcon size={22} />
          </span>
          <p className="mt-4 text-[17px] font-semibold text-ink">
            {normalizedQuery ? "No links match your search" : "No links yet"}
          </p>
          <p className="mt-1 max-w-[340px] text-[14px] leading-6 text-muted">
            {normalizedQuery
              ? "Try a different word, short code, or URL."
              : "Paste a long URL above to create your first short link."}
          </p>
        </div>
      ) : (
        <>
          <table className="hidden w-full md:table">
            <thead>
              <tr className="border-b border-line bg-[#fbfbf9] text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-soft">
                <th className="px-6 py-3.5 font-semibold">Link</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 font-semibold">Clicks</th>
                <th className="px-4 py-3.5 font-semibold">Expires</th>
                <th className="px-6 py-3.5 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((link) => (
                <tr
                  key={link.id}
                  className="border-b border-line transition last:border-0 hover:bg-[#fbfbf9]"
                >
                  <td className="max-w-[440px] px-6 py-4">
                    <a
                      href={link.short_url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[14px] font-medium text-link hover:underline"
                    >
                      {link.short_url.replace(/^https?:\/\//, "")}
                    </a>
                    <p className="mt-1 truncate text-[13px] text-muted-soft">
                      {link.original_url}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge status={linkStatus(link)} />
                  </td>
                  <td className="px-4 py-4 text-[14px] font-medium text-ink">
                    {link.clicks}
                  </td>
                  <td className="px-4 py-4 text-[14px] text-muted">
                    {formatDate(link.expires_at)}
                  </td>
                  <td className="px-6 py-4">
                    <ActionButtons link={link} onEdit={onEdit} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="divide-y divide-line md:hidden">
            {filtered.map((link) => (
              <article key={link.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <a
                    href={link.short_url}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 truncate font-mono text-[15px] font-medium text-link hover:underline"
                  >
                    {shortPath(link.short_url)}
                  </a>
                  <StatusBadge status={linkStatus(link)} />
                </div>

                <p className="mt-1.5 truncate text-[14px] text-muted">
                  {link.original_url}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-[13px] text-muted-soft">
                    {link.clicks} clicks
                    <span className="mx-1.5 text-line-strong">·</span>
                    Expires {formatDate(link.expires_at)}
                  </p>
                  <ActionButtons link={link} onEdit={onEdit} />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
