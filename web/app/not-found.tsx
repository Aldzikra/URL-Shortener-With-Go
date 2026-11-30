import type { Metadata } from "next";
import { LinkNotFound } from "@/components/link-not-found";

export const metadata: Metadata = {
  title: "Link not found",
};

export default function NotFound() {
  return <LinkNotFound />;
}
