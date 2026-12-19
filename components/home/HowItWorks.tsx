"use client";

import { motion } from "motion/react";
import { HiBadgeCheck, HiClipboardList, HiSearch, HiSparkles } from "react-icons/hi";
import Reveal from "@/components/Reveal";

const steps = [
  { Icon: HiSearch, title: "Explore packages", text: "Browse menus and fixed per person prices." },
  { Icon: HiClipboardList, title: "Submit your requirements", text: "Share your event date, venue and guest count." },
  { Icon: HiBadgeCheck, title: "Confirm your quotation", text: "The manager accepts and your total is confirmed." },
  { Icon: HiSparkles, title: "Enjoy your event", text: "Pay only after the catering service is delivered." },
];

export default function HowItWorks() {
  return (
    <section className="bg-leaf/5">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <h2 className="mb-14 text-center text-3xl font-bold text-leaf">How CaterPro works</h2>
        </Reveal>

        <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            className="absolute left-[12%] right-[12%] top-8 hidden h-0.5 origin-left bg-marigold lg:block"
          />
          {steps.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.15} className="h-full">
              <div className="relative flex h-full flex-col items-center rounded-2xl bg-white p-6 pt-10 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <motion.span
                  whileHover={{ rotate: 8, scale: 1.1 }}
                  className="absolute -top-8 flex h-16 w-16 items-center justify-center rounded-full bg-marigold text-3xl text-leaf-dark shadow-md"
                >
                  <Icon />
                </motion.span>
                <p className="mt-2 text-sm font-semibold text-chili">Step {i + 1}</p>
                <h3 className="text-xl font-bold text-leaf">{title}</h3>
                <p className="mt-1 text-ink/70">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}