import Link from "next/link";
import StatusPage from "@/components/StatusPage";

export default function NotFound() {
  return (
    <StatusPage code="404" title="Page not found" text="The page you are looking for does not exist or may have been moved.">
      <Link href="/" className="rounded-lg bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dark">
        Back to homepage
      </Link>
      <Link href="/packages" className="rounded-lg border border-leaf px-6 py-3 font-semibold text-leaf hover:bg-leaf hover:text-white">
        Browse packages
      </Link>
    </StatusPage>
  );
}