import Link from "next/link";
import { Logo } from "@/components/logo";
import { LandingHero } from "@/components/landing/hero";
import {
  ChartIcon,
  ClockIcon,
  LockIcon,
  PauseIcon,
} from "@/components/icons";

const features = [
  {
    icon: ChartIcon,
    title: "Click counts",
    description:
      "Every redirect is counted, so you know which links people actually open.",
  },
  {
    icon: ClockIcon,
    title: "Expiry dates",
    description:
      "Set a date and the link stops working on its own — handy for promos and one-off shares.",
  },
  {
    icon: PauseIcon,
    title: "Pause anytime",
    description:
      "Switch a link off without deleting it. Turn it back on with one toggle.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create an account",
    description:
      "Sign up with a username, email and password. Takes a few seconds.",
  },
  {
    number: "02",
    title: "Paste your link",
    description:
      "Drop in any long URL and get a short code right away.",
  },
  {
    number: "03",
    title: "Share and track",
    description:
      "Copy the short link anywhere and watch the clicks add up in your dashboard.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-full flex-col bg-ground">
      <header className="mx-auto flex h-[88px] w-full max-w-[1260px] items-center justify-between px-6 lg:px-10">
        <Logo />

        <nav className="flex items-center gap-6 text-[14px] font-medium text-muted sm:gap-8">
          <a
            href="#features"
            className="hidden transition hover:text-ink sm:inline"
          >
            Features
          </a>
          <Link href="/login" className="transition hover:text-ink">
            Log in
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-ink px-5 text-[14px] font-semibold text-white transition hover:bg-[#2a2a2a]"
          >
            Get started
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <LandingHero />

        <section
          id="features"
          className="mx-auto w-full max-w-[1260px] px-6 pb-24 lg:px-10 lg:pb-32"
        >
          <h2 className="max-w-[640px] text-[38px] font-bold leading-[1.08] tracking-[-0.035em] text-ink sm:text-[46px]">
            Everything a short link needs.
            <br />
            Nothing it doesn&apos;t.
          </h2>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-xl border border-line bg-surface p-7"
                >
                  <span className="grid size-12 place-items-center rounded-xl bg-[#ECECFF] text-link">
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-7 text-[18px] font-semibold text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-7 text-muted">
                    {feature.description}
                  </p>
                </article>
              );
            })}

            <article className="rounded-xl border border-line bg-surface p-7 md:col-span-3">
              <span className="grid size-12 place-items-center rounded-xl bg-[#ECECFF] text-link">
                <LockIcon size={22} />
              </span>
              <h3 className="mt-7 text-[18px] font-semibold text-ink">
                Private dashboard
              </h3>
              <p className="mt-3 max-w-[620px] text-[15px] leading-7 text-muted">
                Your links live behind your own account. Only you can edit or
                delete them.
              </p>
            </article>
          </div>
        </section>

        <section className="bg-ink py-20 text-white lg:py-24">
          <div className="mx-auto w-full max-w-[1260px] px-6 lg:px-10">
            <h2 className="text-[36px] font-bold tracking-[-0.035em] sm:text-[42px]">
              How it works
            </h2>

            <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
              {steps.map((step) => (
                <div key={step.number}>
                  <p className="font-mono text-[13px] font-semibold text-[#8E8EFF]">
                    {step.number}
                  </p>
                  <h3 className="mt-4 text-[21px] font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-[360px] text-[15px] leading-7 text-white/55">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-24 text-center lg:py-32">
          <h2 className="mx-auto max-w-[620px] text-[40px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[50px]">
            Ready to tidy up your links?
          </h2>
          <p className="mt-5 text-[16px] text-muted">
            Free forever. No credit card.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent px-7 text-[15px] font-semibold text-white transition hover:bg-accent-hover sm:w-auto"
            >
              Create free account
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-line bg-surface px-7 text-[15px] font-semibold text-ink transition hover:border-line-strong sm:w-auto"
            >
              Log in
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[1260px] items-center justify-between px-6 py-7 text-[13px] text-muted-soft lg:px-10">
          <p>© 2026 snip</p>
          <a
            href="https://github.com/aldzikra/url-shortener"
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-ink"
          >
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
