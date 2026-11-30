import { Logo } from "@/components/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ground lg:grid lg:grid-cols-[minmax(380px,35%)_1fr]">
      <aside className="flex flex-col bg-ink px-6 pb-10 pt-7 text-white lg:justify-between lg:px-14 lg:py-14">
        <Logo variant="light" />

        <div className="mt-10 lg:mt-0">
          <h2 className="max-w-[420px] text-[40px] font-bold leading-[1.06] tracking-[-0.04em] sm:text-[48px] lg:text-[52px]">
            Long links in,
            <br />
            short links out.
          </h2>
          <p className="mt-5 hidden max-w-[380px] text-[16px] leading-7 text-white/55 lg:block">
            Create, track clicks, pause or set an expiry on every link you
            share.
          </p>
        </div>

        <div className="hidden font-mono text-[14px] leading-7 text-white/50 lg:block">
          <p>example.com/blog/2026/how-we-built… →</p>
          <p className="text-white/80">localhost:5000/pR7mZt</p>
        </div>
      </aside>

      <main className="flex items-center justify-center px-6 py-12 lg:px-16 lg:py-20">
        <div className="w-full max-w-[500px]">{children}</div>
      </main>
    </div>
  );
}
