"use client";

import { useEffect, useState } from "react";
import { ApiError, deleteLink, updateLink } from "@/lib/api";
import {
  fromDateTimeLocal,
  normalizeUrl,
  shortPath,
  toDateTimeLocal,
} from "@/lib/format";
import type { LinkItem } from "@/lib/types";
import { CloseIcon } from "@/components/icons";

type EditLinkModalProps = {
  link: LinkItem;
  initialConfirmDelete?: boolean;
  onClose: () => void;
  onSaved: (link: LinkItem) => void;
  onDeleted: (id: string) => void;
  onToast: (message: string) => void;
  onUnauthorized: () => void;
};

export function EditLinkModal({
  link,
  initialConfirmDelete = false,
  onClose,
  onSaved,
  onDeleted,
  onToast,
  onUnauthorized,
}: EditLinkModalProps) {
  const [originalUrl, setOriginalUrl] = useState(link.original_url);
  const [expiry, setExpiry] = useState(toDateTimeLocal(link.expires_at));
  const [active, setActive] = useState(link.is_active);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(initialConfirmDelete);
  const [error, setError] = useState("");

  useEffect(() => {
    setOriginalUrl(link.original_url);
    setExpiry(toDateTimeLocal(link.expires_at));
    setActive(link.is_active);
    setError("");
    setConfirmDelete(initialConfirmDelete);
  }, [link, initialConfirmDelete]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  async function handleSave() {
    setError("");

    const normalized = normalizeUrl(originalUrl);
    if (!normalized) {
      setError("Enter a valid URL, like https://example.com/page");
      return;
    }

    setSaving(true);

    try {
      const updated = await updateLink(link.id, {
        original_url: normalized,
        expires_at: fromDateTimeLocal(expiry),
        is_active: active,
      });

      onSaved(updated);
      onToast("Link updated.");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }

      setError(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setError("");
    setDeleting(true);

    try {
      await deleteLink(link.id);
      onDeleted(link.id);
      onToast("Link deleted.");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }

      setError(err instanceof Error ? err.message : "Could not delete the link.");
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-6"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-link-title"
        className="relative max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-t-2xl bg-surface shadow-2xl sm:max-h-[90vh] sm:rounded-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-line-strong sm:hidden" />

        <div className="flex items-center justify-between px-5 pb-4 pt-5 sm:px-7 sm:pb-5 sm:pt-7">
          <h2
            id="edit-link-title"
            className="text-[26px] font-bold tracking-[-0.03em] text-ink"
          >
            Edit link
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 place-items-center rounded-lg text-muted transition hover:bg-ground hover:text-ink focus-ring"
          >
            <CloseIcon size={21} />
          </button>
        </div>

        <div className="border-t border-line px-5 py-5 sm:px-7 sm:py-6">
          {confirmDelete ? (
            <div>
              <div className="rounded-xl bg-danger p-4">
                <p className="text-[15px] font-semibold text-danger-deep">
                  Delete this link?
                </p>
                <p className="mt-1 text-[14px] leading-6 text-danger-ink">
                  The short link <strong>{shortPath(link.short_url)}</strong> will
                  stop working immediately. This cannot be undone.
                </p>
              </div>
              {error ? (
                <p className="mt-3 text-[14px] text-danger-ink" role="alert">
                  {error}
                </p>
              ) : null}
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-ground p-4">
                <p className="text-[12px] text-muted-soft">Short link</p>
                <div className="mt-1 flex items-center justify-between gap-4">
                  <p className="min-w-0 truncate font-mono text-[15px] font-medium text-link">
                    {shortPath(link.short_url)}
                  </p>
                  <p className="shrink-0 text-[14px] text-muted">
                    {link.clicks} clicks
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="edit-url"
                  className="mb-2 block text-[16px] font-semibold text-ink"
                >
                  Original URL
                </label>
                <input
                  id="edit-url"
                  type="text"
                  inputMode="url"
                  value={originalUrl}
                  onChange={(event) => setOriginalUrl(event.target.value)}
                  className="h-14 w-full rounded-[10px] border border-line bg-surface px-4 text-[16px] text-ink outline-none transition placeholder:text-[#93938d] focus:border-accent focus:ring-4 focus:ring-accent/10"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="edit-expiry"
                  className="mb-2 block text-[16px] font-semibold text-ink"
                >
                  Expires at
                </label>
                <input
                  id="edit-expiry"
                  type="datetime-local"
                  value={expiry}
                  onChange={(event) => setExpiry(event.target.value)}
                  className="h-14 w-full rounded-[10px] border border-line bg-surface px-4 text-[16px] text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10"
                />
                <p className="mt-2 text-[14px] text-muted-soft">
                  Leave empty for no expiry. After this date the link returns
                  404.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-line p-4">
                <div>
                  <p className="text-[16px] font-semibold text-ink">Active</p>
                  <p className="mt-0.5 text-[14px] text-muted">
                    Paused links stop redirecting.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => setActive((value) => !value)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition focus-ring ${
                    active ? "bg-accent" : "bg-line-strong"
                  }`}
                >
                  <span
                    className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${
                      active ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>

              {error ? (
                <p className="mt-4 text-[14px] text-danger-ink" role="alert">
                  {error}
                </p>
              ) : null}
            </>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5">
          {confirmDelete ? (
            <>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
                className="inline-flex h-12 items-center justify-center rounded-lg border border-line bg-surface px-5 text-[15px] font-semibold text-ink transition hover:border-line-strong focus-ring sm:order-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex h-12 items-center justify-center rounded-lg bg-danger-ink px-5 text-[15px] font-semibold text-white transition hover:bg-danger-deep focus-ring disabled:cursor-not-allowed disabled:opacity-70 sm:order-2"
              >
                {deleting ? "Deleting..." : "Delete link"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex h-12 items-center justify-center rounded-lg border border-[#f3c5c0] px-5 text-[15px] font-semibold text-danger-ink transition hover:bg-danger focus-ring sm:order-1"
              >
                Delete link
              </button>

              <div className="flex flex-col gap-3 sm:order-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="hidden h-12 items-center justify-center rounded-lg border border-line bg-surface px-5 text-[15px] font-semibold text-ink transition hover:border-line-strong focus-ring sm:inline-flex"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex h-12 items-center justify-center rounded-lg bg-accent px-6 text-[15px] font-semibold text-white transition hover:bg-accent-hover focus-ring disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
