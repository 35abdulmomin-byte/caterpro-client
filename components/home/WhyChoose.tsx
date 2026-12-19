"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { HiAdjustments, HiCalendar, HiCurrencyDollar, HiLockClosed, HiShieldCheck } from "react-icons/hi";
import Reveal from "@/components/Reveal";

const reasons = [
  { Icon: HiShieldCheck, title: "Verified catering partners", text: "Every manager account is approved by our admin team." },
  { Icon: HiAdjustments, title: "Flexible catering packages", text: "Menus made for different events and budgets." },
  { Icon: HiCurrencyDollar, title: "Transparent pricing", text: "A fixed price per person, with the total calculated for you." },
  { Icon: HiCalendar, title: "Easy booking management", text: "Track every request and event from your dashboard." },
  { Icon: HiLockClosed, title: "Secure online payments", text: "Pay safely by card after your event is completed." },
];

export default function WhyChoose() {
  return (
    <section className="bg-leaf-dark text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2">
        <Reveal>
          <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-3xl">
            <Image src="/food-1.jpg" alt="A long table of freshly served catering trays" fill sizes="(min-width: 1024px) 28rem, 90vw" className="object-cover" />
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-5 left-5 rounded-xl bg-marigold p-4 text-leaf-dark shadow-lg"
            >
              <p className="text-sm">No surprises</p>
              <p className="text-lg font-bold">Fixed price per person</p>
            </motion.div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <h2 className="mb-8 text-3xl font-bold">Why choose CaterPro?</h2>
          </Reveal>
          <ul className="space-y-5">
            {reasons.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.1}>
                <li className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-marigold text-2xl text-leaf-dark">
                    <Icon />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">{title}</h3>
                    <p className="text-white/75">{text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}