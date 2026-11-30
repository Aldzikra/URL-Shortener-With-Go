import Link from "next/link";
import { Logo } from "@/components/logo";

export function LinkNotFound({
  code,
  shortDomain = "localhost:5000",
}: {
  code?: string;
  shortDomain?: string;
}) {
  return (
    <main className="relative flex min-h-screen flex-col bg-ground">
      <div className="mx-auto flex h-[72px] w-full max-w-[1260px] items-center px-6 lg:px-10">
        <Logo />
      </div>

      <div className="flex flex-1 items-center justify-center px-6 pb-24">
        <div className="w-full max-w-[640px] text-center">
          {code ? (
            <span className="inline-flex max-w-full items-center rounded-full border border-line bg-surface px-5 py-2 font-mono text-[13px] text-muted shadow-[0_1px_2px_rgba(18,18,18,0.03)]">
              <span className="truncate">
                {shortDomain}/{code}
              </span>
            </span>
          ) : null}

          <p className="mt-7 text-[84px] font-bold leading-none tracking-[-0.06em] text-ink sm:text-[96px]">
            404
          </p>

          <h1 className="mt-3 text-[28px] font-bold tracking-[-0.03em] text-ink sm:text-[32px]">
            This link doesn&apos;t go anywhere
          </h1>

          <p className="mx-auto mt-3 max-w-[540px] text-[16px] leading-7 text-muted">
            It may have expired, been paused, or never existed. Ask whoever
            shared it for a new one.
          </p>

          <Link
            href="/register"
            className="mt-7 inline-flex h-12 items-center justify-center rounded-lg bg-ink px-6 text-[15px] font-semibold text-white transition hover:bg-[#2a2a2a] focus-ring"
          >
            Make your own short link
          </Link>
        </div>
      </div>
    </main>
  );
}
