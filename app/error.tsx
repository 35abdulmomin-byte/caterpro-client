"use client";

import Link from "next/link";
import StatusPage from "@/components/StatusPage";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <StatusPage code="500" title="Something went wrong" text="An unexpected error happened. Please try again, or return to the homepage.">
      <button type="button" onClick={reset} className="rounded-lg bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dark">
        Try again
      </button>
      <Link href="/" className="rounded-lg border border-leaf px-6 py-3 font-semibold text-leaf hover:bg-leaf hover:text-white">
        Back to homepage
      </Link>
    </StatusPage>
  );
}