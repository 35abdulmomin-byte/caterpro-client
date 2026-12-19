import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";

export default function PartnerCTA() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl text-center text-white">
          <Image src="/food-4.jpg" alt="" fill sizes="(min-width: 1152px) 72rem, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-leaf-dark/80" />
          <div className="relative px-6 py-16">
            <h2 className="text-3xl font-bold sm:text-4xl">Run a catering business?</h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-white/85">
              Join CaterPro to list your packages, receive booking requests and manage your events from one dashboard.
            </p>
            <Link href="/contact" className="mt-8 inline-block rounded-lg bg-marigold px-7 py-3 font-semibold text-leaf-dark transition hover:-translate-y-0.5 hover:brightness-110">
              Become a Catering Partner
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}