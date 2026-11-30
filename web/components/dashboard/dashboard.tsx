"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, listLinks } from "@/lib/api";
import { clearAuth, getAuth } from "@/lib/auth";
import { initials, linkStatus } from "@/lib/format";
import type { AuthSession, LinkItem } from "@/lib/types";
import { Logo } from "@/components/logo";
import { ShortenCard } from "@/components/dashboard/shorten-card";
import { LinkList } from "@/components/dashboard/link-list";
import { EditLinkModal } from "@/components/dashboard/edit-link-modal";
import { CheckIcon, LogoutIcon } from "@/components/icons";

type EditingState = {
  link: LinkItem;
  confirmDelete: boolean;
};

export function Dashboard() {
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [checking, setChecking] = useState(true);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [initialUrl, setInitialUrl] = useState("");
  const [editing, setEditing] = useState<EditingState | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");

  const goToLogin = useCallback(() => {
    clearAuth();
    router.replace("/login");
  }, [router]);

  const loadLinks = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const data = await listLinks();
      setLinks(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        goToLogin();
        return;
      }

      setLoadError(
        err instanceof Error ? err.message : "Could not load your links.",
      );
    } finally {
      setLoading(false);
    }
  }, [goToLogin]);

  useEffect(() => {
    const auth = getAuth();
    if (!auth) {
      router.replace("/login");
      return;
    }

    setSession(auth);
    setChecking(false);

    const params = new URLSearchParams(window.location.search);
    const url = params.get("url");
    if (url) {
      setInitialUrl(url);
      window.history.replaceState({}, "", "/dashboard");
    }

    loadLinks();
  }, [router, loadLinks]);

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(timeout);
  }, [toast]);

  const stats = useMemo(
    () => ({
      total: links.length,
      clicks: links.reduce((sum, link) => sum + link.clicks, 0),
      active: links.filter((link) => linkStatus(link) === "active").length,
    }),
    [links],
  );

  function handleCreated(link: LinkItem) {
    setLinks((current) => [link, ...current]);
    setToast("Short link created.");
  }

  function handleSaved(updated: LinkItem) {
    setLinks((current) =>
      current.map((link) => (link.id === updated.id ? updated : link)),
    );
  }

  function handleDeleted(id: string) {
    setLinks((current) => current.filter((link) => link.id !== id));
  }

  function handleLogout() {
    clearAuth();
    router.replace("/login");
  }

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-ground">
        <div
          className="size-8 animate-spin rounded-full border-2 border-line border-t-accent"
          aria-label="Loading"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ground">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-[72px] w-full max-w-[1260px] items-center justify-between px-5 lg:px-10">
          <Logo />

          <div className="hidden items-center gap-5 sm:flex">
            <span className="max-w-[220px] truncate text-[14px] text-muted">
              {session?.user.username}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-line bg-surface px-5 text-[14px] font-medium text-ink transition hover:border-line-strong focus-ring"
            >
              Log out
            </button>
          </div>

          <div className="relative sm:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Account menu"
              aria-expanded={menuOpen}
              className="grid size-10 place-items-center rounded-full bg-[#ECECFF] text-[13px] font-semibold text-link focus-ring"
            >
              {initials(session?.user.username ?? "")}
            </button>

            {menuOpen ? (
              <>
                <button
                  type="button"
                  aria-label="Close account menu"
                  onClick={() => setMenuOpen(false)}
                  className="fixed inset-0 z-10 cursor-default"
                />
                <div className="absolute right-0 top-12 z-20 w-60 rounded-xl border border-line bg-surface p-2 shadow-xl">
                  <div className="px-3 py-2">
                    <p className="truncate text-[14px] font-semibold text-ink">
                      {session?.user.username}
                    </p>
                    <p className="truncate text-[12px] text-muted">
                      {session?.user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[14px] font-medium text-danger-ink transition hover:bg-danger"
                  >
                    <LogoutIcon size={16} />
                    Log out
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1260px] px-5 py-8 lg:px-10 lg:py-10">
        <ShortenCard
          initialUrl={initialUrl}
          onCreated={handleCreated}
          onUnauthorized={goToLogin}
        />

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface p-6">
            <p className="text-[14px] text-muted">Total links</p>
            <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.03em] text-ink">
              {stats.total}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-6">
            <p className="text-[14px] text-muted">Total clicks</p>
            <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.03em] text-ink">
              {stats.clicks}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-6">
            <p className="text-[14px] text-muted">Active</p>
            <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.03em] text-ink">
              {stats.active}
            </p>
          </div>
        </div>

        {loadError ? (
          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#f3c5c0] bg-danger px-4 py-3 text-[14px] text-danger-ink sm:flex-row sm:items-center sm:justify-between">
            <p>{loadError}</p>
            <button
              type="button"
              onClick={loadLinks}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#f3c5c0] bg-white/60 px-4 text-[13px] font-semibold transition hover:bg-white"
            >
              Try again
            </button>
          </div>
        ) : null}

        <div className="mt-6">
          <LinkList
            links={links}
            loading={loading}
            query={query}
            onQueryChange={setQuery}
            onEdit={(link, confirmDelete = false) =>
              setEditing({ link, confirmDelete })
            }
          />
        </div>
      </main>

      {editing ? (
        <EditLinkModal
          link={editing.link}
          initialConfirmDelete={editing.confirmDelete}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
          onToast={setToast}
          onUnauthorized={goToLogin}
        />
      ) : null}

      {toast ? (
        <div
          className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-[14px] font-medium text-white shadow-xl"
          role="status"
        >
          <CheckIcon size={16} className="text-[#7be3a2]" />
          {toast}
        </div>
      ) : null}
    </div>
  );
}
