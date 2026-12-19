"use client";

import Image from "next/image";
import { motion } from "motion/react";
import Marquee from "@/components/Marquee";
import Reveal from "@/components/Reveal";

const photos = [
  { src: "/food-1.jpg", alt: "Trays of catered food on a long table" },
  { src: "/food-2.jpg", alt: "A basket of food for a wedding" },
  { src: "/food-3.jpg", alt: "Boxes of sandwiches and pastries" },
  { src: "/food-4.jpg", alt: "A green plate full of food" },
  { src: "/food-5.jpg", alt: "A person holding a plate of barbecue" },
];

export default function Gallery() {
  return (
    <section className="py-16">
      <Reveal>
        <div className="mx-auto mb-8 max-w-6xl px-4">
          <h2 className="text-3xl font-bold text-leaf">A taste of what you can book</h2>
          <p className="mt-2 text-ink/70">From grand buffets to cosy gatherings.</p>
        </div>
      </Reveal>
      <Marquee duration={40}>
        {photos.map((p) => (
          <motion.div
            key={p.src}
            whileHover={{ scale: 1.03 }}
            className="relative mr-5 h-60 w-80 shrink-0 overflow-hidden rounded-2xl"
          >
            <Image src={p.src} alt={p.alt} fill sizes="320px" className="object-cover transition duration-500 hover:scale-110" />
          </motion.div>
        ))}
      </Marquee>
    </section>
  );
}