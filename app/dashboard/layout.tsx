"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HiMenu, HiX } from "react-icons/hi";
import { authClient } from "@/lib/auth-client";

const menus: Record<string, { href: string; label: string }[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview" },
    { href: "/packages", label: "Explore packages" },
    { href: "/dashboard/customer/bookings", label: "My bookings" },
    { href: "/dashboard/customer/payments", label: "Payments" },
    { href: "/dashboard/customer/profile", label: "Profile" },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview" },
    { href: "/dashboard/manager/packages", label: "My packages" },
    { href: "/dashboard/manager/bookings", label: "Booking requests" },
    { href: "/dashboard/manager/events", label: "Events" },
    { href: "/dashboard/manager/payments", label: "Payments" },
    { href: "/dashboard/manager/profile", label: "Profile" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview" },
    { href: "/dashboard/admin/managers", label: "Managers" },
    { href: "/dashboard/admin/customers", label: "Customers" },
    { href: "/dashboard/admin/packages", label: "Packages" },
    { href: "/dashboard/admin/categories", label: "Categories" },
    { href: "/dashboard/admin/bookings", label: "Bookings" },
    { href: "/dashboard/admin/transactions", label: "Transactions" },
    { href: "/dashboard/admin/profile", label: "Profile" },
  ],
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const role = session?.user.role || "customer";
  const allowed = !!session && pathname.startsWith(`/dashboard/${role}`);

  useEffect(() => {
    if (isPending) return;
    if (!session) router.replace("/login");
    else if (!allowed) router.replace(`/dashboard/${role}`);
  }, [isPending, session, allowed, role, router]);

  if (isPending || !allowed) return <p className="py-20 text-center">Loading dashboard...</p>;

  const links = (menus[role] || []).map((item) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={() => setOpen(false)}
      className={`block rounded-lg px-4 py-2 font-medium ${pathname === item.href ? "bg-leaf text-white" : "hover:bg-leaf/10"}`}
    >
      {item.label}
    </Link>
  ));

  return (
    <div className="md:flex">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Toggle dashboard menu"
        className="flex items-center gap-2 px-4 py-3 text-leaf md:hidden"
      >
        {open ? <HiX className="text-2xl" /> : <HiMenu className="text-2xl" />} Menu
      </button>
      <aside className={`${open ? "block" : "hidden"} w-full border-r border-leaf/10 bg-white p-4 md:block md:w-60`}>
        <p className="mb-1 truncate font-bold text-leaf">{session?.user.name}</p>
        <p className="mb-4 text-sm capitalize text-ink/70">{role}</p>
        <nav className="space-y-1">{links}</nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}