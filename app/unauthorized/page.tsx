"use client";

import Link from "next/link";
import StatusPage from "@/components/StatusPage";
import { authClient } from "@/lib/auth-client";

export default function UnauthorizedPage() {
  const { data: session } = authClient.useSession();

  return (
    <StatusPage code="403" title="You do not have access" text="This page is not available for your account. If you think this is a mistake, please contact us.">
      <Link href="/" className="rounded-lg bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dark">
        Back to homepage
      </Link>
      {session ? (
        <Link href={`/dashboard/${session.user.role || "customer"}`} className="rounded-lg border border-leaf px-6 py-3 font-semibold text-leaf hover:bg-leaf hover:text-white">
          Go to my dashboard
        </Link>
      ) : (
        <Link href="/login" className="rounded-lg border border-leaf px-6 py-3 font-semibold text-leaf hover:bg-leaf hover:text-white">
          Login
        </Link>
      )}
    </StatusPage>
  );
}