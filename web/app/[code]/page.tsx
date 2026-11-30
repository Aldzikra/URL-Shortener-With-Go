import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LinkNotFound } from "@/components/link-not-found";

const API_URL = process.env.API_URL ?? "http://localhost:5000";

async function resolveCode(code: string) {
  try {
    const response = await fetch(`${API_URL}/${encodeURIComponent(code)}`, {
      redirect: "manual",
      cache: "no-store",
    });

    if (response.status >= 300 && response.status < 400) {
      return response.headers.get("location");
    }

    return null;
  } catch {
    return null;
  }
}

async function RedirectContent({ code }: { code: string }) {
  const location = await resolveCode(code);

  if (location) {
    redirect(location);
  }

  return (
    <LinkNotFound
      code={code}
      shortDomain={API_URL.replace(/^https?:\/\//, "")}
    />
  );
}

function Loading() {
  return (
    <div className="grid min-h-screen place-items-center bg-ground">
      <div
        className="size-8 animate-spin rounded-full border-2 border-line border-t-accent"
        aria-label="Redirecting"
      />
    </div>
  );
}

export default function CodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={<Loading />}>
      {params.then(({ code }) => (
        <RedirectContent code={code} />
      ))}
    </Suspense>
  );
}
