"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { HiMenu, HiX } from "react-icons/hi";
import { authClient } from "@/lib/auth-client";
import Logo from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  const close = () => {
    setOpen(false);
    setMenu(false);
  };

  async function handleLogout() {
    const { error } = await authClient.signOut();
    if (error) return toast.error("Logout failed");
    close();
    toast.success("Logged out");
    router.push("/");
  }

  const user = session?.user;
  const dashboard = `/dashboard/${user?.role || "customer"}`;

  const navLinks = links.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      onClick={close}
      className={`py-2 font-medium hover:text-chili ${pathname === href ? "text-chili" : "text-ink"}`}
    >
      {label}
    </Link>
  ));

  const authArea = isPending ? (
    <div className="h-10 w-10 animate-pulse rounded-full bg-leaf/20" />
  ) : user ? (
    <div className="relative">
      <button
        type="button"
        onClick={() => setMenu(!menu)}
        aria-label="User menu"
        aria-expanded={menu}
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-leaf font-bold text-white"
      >
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt={user.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        ) : (
          user.name.charAt(0).toUpperCase()
        )}
      </button>
      {menu && (
        <div className="absolute left-0 z-50 mt-2 w-52 rounded-lg border border-leaf/10 bg-white p-2 shadow-lg md:left-auto md:right-0">
          <p className="truncate px-3 py-2 font-semibold text-leaf">{user.name}</p>
          <Link href={dashboard} onClick={close} className="block rounded px-3 py-2 hover:bg-leaf/10">
            Dashboard
          </Link>
          <button type="button" onClick={handleLogout} className="block w-full rounded px-3 py-2 text-left text-chili hover:bg-chili/10">
            Logout
          </button>
        </div>
      )}
    </div>
  ) : (
    <div className="flex gap-3">
      <Link href="/login" onClick={close} className="rounded-lg border border-leaf px-4 py-2 font-semibold text-leaf hover:bg-leaf hover:text-white">
        Login
      </Link>
      <Link href="/register" onClick={close} className="rounded-lg bg-leaf px-4 py-2 font-semibold text-white hover:bg-leaf-dark">
        Register
      </Link>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-leaf/10 bg-rice">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">{navLinks}</div>
        <div className="hidden md:block">{authArea}</div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="text-3xl text-leaf md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <HiX /> : <HiMenu />}
        </button>
      </nav>
      {open && (
        <div className="flex flex-col gap-2 px-4 pb-4 md:hidden">
          {navLinks}
          {authArea}
        </div>
      )}
    </header>
  );
}