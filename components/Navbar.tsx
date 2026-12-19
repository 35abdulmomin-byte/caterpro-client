"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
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
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        setOpen(false);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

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
  const role = user?.role || "customer";
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const desktopLinks = links.map(({ href, label }) => (
    <Link key={href} href={href} onClick={close} className="relative px-1 py-2 font-medium text-ink transition hover:text-leaf">
      {label}
      {isActive(href) && (
        <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded bg-marigold" />
      )}
    </Link>
  ));

  const mobileLinks = links.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      onClick={close}
      className={`rounded-lg px-3 py-2 font-medium ${isActive(href) ? "bg-leaf/10 text-leaf" : "text-ink"}`}
    >
      {label}
    </Link>
  ));

  const dropdownItem = "block w-full rounded-lg px-3 py-2 text-left hover:bg-leaf/10";

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled ? "border-leaf/10 bg-rice/85 shadow-sm backdrop-blur-md" : "border-transparent bg-rice"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">{desktopLinks}</div>

        <div className="hidden md:block">
          {isPending ? (
            <div className="h-10 w-10 animate-pulse rounded-full bg-leaf/20" />
          ) : user ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenu(!menu)}
                aria-label="User menu"
                aria-expanded={menu}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-leaf font-bold text-white ring-2 ring-marigold ring-offset-2 ring-offset-rice"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt={user.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-3 w-64 origin-top-right rounded-xl border border-leaf/10 bg-white p-2 shadow-xl"
                  >
                    <div className="border-b border-leaf/10 px-3 pb-2 pt-1">
                      <p className="truncate font-semibold text-leaf">{user.name}</p>
                      <p className="truncate text-sm text-ink/70">{user.email}</p>
                      <span className="mt-1 inline-block rounded-full bg-marigold px-2 py-0.5 text-xs font-semibold capitalize text-leaf-dark">{role}</span>
                    </div>
                    <div className="pt-2">
                      <Link href={`/dashboard/${role}`} onClick={close} className={dropdownItem}>Dashboard</Link>
                      <Link href={`/dashboard/${role}/profile`} onClick={close} className={dropdownItem}>Profile</Link>
                      <button type="button" onClick={handleLogout} className={`${dropdownItem} text-chili hover:bg-chili/10`}>Logout</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex gap-3">
              <Link href="/login" className="rounded-lg border border-leaf px-4 py-2 font-semibold text-leaf transition hover:bg-leaf hover:text-white">Login</Link>
              <Link href="/register" className="rounded-lg bg-leaf px-4 py-2 font-semibold text-white transition hover:bg-leaf-dark">Register</Link>
            </div>
          )}
        </div>

        <button type="button" onClick={() => setOpen(!open)} className="text-3xl text-leaf md:hidden" aria-label="Toggle menu" aria-expanded={open}>
          {open ? <HiX /> : <HiMenu />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 pb-4">
              {mobileLinks}
              <div className="mt-2 flex flex-col gap-2 border-t border-leaf/10 pt-3">
                {isPending ? null : user ? (
                  <>
                    <p className="px-3 text-sm text-ink/70">Signed in as <b>{user.name}</b></p>
                    <Link href={`/dashboard/${role}`} onClick={close} className="rounded-lg bg-leaf px-4 py-2 text-center font-semibold text-white">Dashboard</Link>
                    <Link href={`/dashboard/${role}/profile`} onClick={close} className="rounded-lg border border-leaf px-4 py-2 text-center font-semibold text-leaf">Profile</Link>
                    <button type="button" onClick={handleLogout} className="rounded-lg px-4 py-2 font-semibold text-chili">Logout</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={close} className="rounded-lg border border-leaf px-4 py-2 text-center font-semibold text-leaf">Login</Link>
                    <Link href="/register" onClick={close} className="rounded-lg bg-leaf px-4 py-2 text-center font-semibold text-white">Register</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}