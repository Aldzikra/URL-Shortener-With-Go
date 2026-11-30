"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";

type CopyButtonProps = {
  value: string;
  variant?: "icon" | "light";
  label?: string;
  className?: string;
};

async function writeToClipboard(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function CopyButton({
  value,
  variant = "icon",
  label = "Copy",
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await writeToClipboard(value);
      setCopied(true);

      if (timeout.current) clearTimeout(timeout.current);
      timeout.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (variant === "light") {
    return (
      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 text-[14px] font-semibold text-ink transition hover:bg-[#f1f1ee] focus-ring ${className}`}
        aria-label={copied ? "Copied" : label}
      >
        {copied ? <CheckIcon size={15} /> : null}
        {copied ? "Copied" : label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? "Copied" : label}
      aria-label={copied ? "Copied" : label}
      className={`grid size-9 place-items-center rounded-lg text-muted transition hover:bg-ground hover:text-ink focus-ring ${className}`}
    >
      {copied ? (
        <CheckIcon size={17} className="text-success-ink" />
      ) : (
        <CopyIcon size={17} />
      )}
    </button>
  );
}
