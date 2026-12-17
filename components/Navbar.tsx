"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { HiMenu, HiX } from "react-icons/hi";
import Logo from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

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

  const authButtons = (
    <>
      <Link href="/login" onClick={close} className="rounded-lg border border-leaf px-4 py-2 text-center font-semibold text-leaf hover:bg-leaf hover:text-white">
        Login
      </Link>
      <Link href="/register" onClick={close} className="rounded-lg bg-leaf px-4 py-2 text-center font-semibold text-white hover:bg-leaf-dark">
        Register
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-leaf/10 bg-rice">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">{navLinks}</div>
        <div className="hidden gap-3 md:flex">{authButtons}</div>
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
          {authButtons}
        </div>
      )}
    </header>
  );
}