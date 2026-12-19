"use client";

import { motion } from "motion/react";

export default function Marquee({ children, duration = 30 }: { children: React.ReactNode; duration?: number }) {
  return (
    <div className="overflow-hidden">
      <motion.div
        className="flex w-max"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration, ease: "linear", repeat: Infinity }}
      >
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden="true">{children}</div>
      </motion.div>
    </div>
  );
}