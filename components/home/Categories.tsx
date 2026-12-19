"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Reveal from "@/components/Reveal";
import { api } from "@/lib/api";

type Category = { _id: string; name: string; description: string; image: string };

export default function Categories() {
  const [categories, setCategories] = useState<Category[] | null>(null);

  useEffect(() => {
    api("/api/categories")
      .then((r) => setCategories(r.data))
      .catch(() => setCategories([]));
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <Reveal>
        <h2 className="mb-2 text-3xl font-bold text-leaf">Popular catering categories</h2>
        <p className="mb-10 text-ink/70">Whatever you are celebrating, we have a menu for it.</p>
      </Reveal>

      {!categories ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => <div key={n} className="aspect-[4/3] animate-pulse rounded-2xl bg-leaf/10" />)}
        </div>
      ) : categories.length === 0 ? (
        <p className="py-10 text-center">Categories will appear here soon.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c._id} delay={i * 0.07} className="h-full">
              <Link href="/packages" className="group relative block aspect-[4/3] overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt={c.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-leaf-dark/90 via-leaf-dark/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h3 className="text-2xl font-bold">{c.name}</h3>
                  <p className="line-clamp-2 max-h-0 text-white/85 opacity-0 transition-all duration-300 group-hover:max-h-16 group-hover:opacity-100">
                    {c.description}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}