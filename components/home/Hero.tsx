"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

const words = "Book the perfect caterer for every celebration".split(" ");
const highlighted = [2, 3];

const container = { show: { transition: { staggerChildren: 0.09, delayChildren: 0.2 } } };
const word = { hidden: { opacity: 0, y: 36 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

const float = (delay: number) => ({
  animate: { y: [0, -12, 0] },
  transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const, delay },
});

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);

  return (
    <section ref={ref} className="relative flex min-h-[85svh] items-center overflow-hidden bg-leaf-dark text-white">
      <motion.div style={{ y: imageY }} className="absolute inset-x-0 -top-[10%] h-[125%]">
        <Image src="/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-leaf-dark via-leaf-dark/80 to-leaf-dark/25" />

      <motion.div style={{ y: textY }} className="relative mx-auto w-full max-w-6xl px-4 py-20">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 inline-block rounded-full border border-marigold/60 px-4 py-1 text-sm font-semibold uppercase tracking-widest text-marigold"
        >
          Catering made simple
        </motion.p>

        <motion.h1 variants={container} initial="hidden" animate="show" className="max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
          {words.map((w, i) => (
            <motion.span key={i} variants={word} className={`mr-3 inline-block ${highlighted.includes(i) ? "text-marigold" : ""}`}>
              {w}
            </motion.span>
          ))}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-6 max-w-xl text-lg text-white/85"
        >
          Compare trusted catering partners, see exactly what is on the menu, and book with a fixed price per person.
          You pay only after your event is delivered.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="mt-9 flex flex-wrap gap-4"
        >
          <Link href="/packages" className="rounded-lg bg-marigold px-7 py-3 font-semibold text-leaf-dark transition hover:-translate-y-0.5 hover:brightness-110">
            Explore Catering Services
          </Link>
          <Link href="/contact" className="rounded-lg border border-white/70 px-7 py-3 font-semibold transition hover:-translate-y-0.5 hover:bg-white hover:text-leaf-dark">
            Become a Catering Partner
          </Link>
        </motion.div>
      </motion.div>

      <motion.div {...float(0)} className="absolute bottom-24 right-[8%] hidden rounded-xl bg-white/15 p-4 backdrop-blur-md lg:block">
        <p className="text-sm text-white/80">Payment</p>
        <p className="text-lg font-bold">Pay after service</p>
      </motion.div>
      <motion.div {...float(1.2)} className="absolute right-[18%] top-[22%] hidden rounded-xl bg-marigold p-4 text-leaf-dark lg:block">
        <p className="text-sm">Pricing</p>
        <p className="text-lg font-bold">Fixed per person</p>
      </motion.div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1.8, repeat: Infinity }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-white/70 sm:block"
        aria-hidden="true"
      >
        ↓ Scroll
      </motion.div>
    </section>
  );
}