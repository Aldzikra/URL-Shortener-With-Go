import Link from "next/link";
import { LinkIcon } from "@/components/icons";

type LogoProps = {
  variant?: "dark" | "light";
  href?: string | null;
  markOnly?: boolean;
  className?: string;
  wordClassName?: string;
};

export function Logo({
  variant = "dark",
  href = "/",
  markOnly = false,
  className = "",
  wordClassName = "",
}: LogoProps) {
  const tile =
    variant === "light"
      ? "bg-white text-ink"
      : "bg-ink text-white";
  const word = variant === "light" ? "text-white" : "text-ink";

  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-lg ${tile}`}
      >
        <LinkIcon size={19} strokeWidth={2.4} />
      </span>
      {!markOnly ? (
        <span
          className={`text-[22px] font-bold leading-none tracking-[-0.03em] ${word} ${wordClassName}`}
        >
          snip
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="snip home" className="focus-ring rounded-lg">
      {content}
    </Link>
  );
}
