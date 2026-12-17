import Link from "next/link";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="18" fill="#f2a71b" />
        <path d="M7 24a11 11 0 0 1 22 0Z" fill="#14412f" />
        <circle cx="18" cy="11" r="2.5" fill="#14412f" />
        <rect x="5" y="25" width="26" height="2.5" rx="1.25" fill="#14412f" />
      </svg>
      <span className={`font-display text-2xl font-bold ${light ? "text-white" : "text-leaf"}`}>
        CaterPro
      </span>
    </Link>
  );
}