import Link from "next/link";
import { FaFacebookF, FaInstagram, FaXTwitter } from "react-icons/fa6";
import Logo from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const socials = [
  { href: "https://facebook.com", label: "Facebook", Icon: FaFacebookF },
  { href: "https://instagram.com", label: "Instagram", Icon: FaInstagram },
  { href: "https://x.com", label: "X", Icon: FaXTwitter },
];

export default function Footer() {
  return (
    <footer className="bg-leaf-dark text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-3 text-white/80">Catering packages for every occasion, booked in one place.</p>
        </div>
        <div>
          <h3 className="mb-3 text-lg font-semibold text-marigold">Quick links</h3>
          <ul className="space-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-marigold">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-lg font-semibold text-marigold">Contact</h3>
          <p>Dhaka, Bangladesh</p>
          <p>hello@caterpro.example</p>
          <div className="mt-4 flex gap-4 text-xl">
            {socials.map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="hover:text-marigold">
                <Icon />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-3 text-lg font-semibold text-marigold">Newsletter</h3>
          <input type="email" placeholder="Your email" aria-label="Your email" className="w-full rounded-lg bg-white px-3 py-2 text-ink" />
          <button type="button" className="mt-3 w-full rounded-lg bg-marigold px-4 py-2 font-semibold text-leaf-dark hover:brightness-110">
            Subscribe
          </button>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-sm text-white/70">
        © {new Date().getFullYear()} CaterPro. All rights reserved.
      </p>
    </footer>
  );
}