"use client";

import { useEffect, useState } from "react";
import Reveal from "@/components/Reveal";
import { api } from "@/lib/api";

type Review = { _id: string; customerName: string; rating: number; comment: string; packageName: string };

export default function Testimonials() {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    api("/api/reviews?limit=6")
      .then((r) => setReviews(r.data))
      .catch(() => setReviews([]));
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <Reveal>
        <h2 className="mb-10 text-3xl font-bold text-leaf">What our customers say</h2>
      </Reveal>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r, i) => (
          <Reveal key={r._id} delay={i * 0.08} className="h-full">
            <figure className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-leaf/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
              <span className="absolute -top-2 right-4 text-8xl font-bold text-marigold/30" aria-hidden="true">“</span>
              <p className="text-xl text-marigold" aria-label={`${r.rating} out of 5 stars`}>
                {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
              </p>
              <blockquote className="relative mt-2 flex-1">{r.comment}</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-leaf font-bold text-white">
                  {r.customerName.charAt(0).toUpperCase()}
                </span>
                <span className="font-semibold text-leaf">
                  {r.customerName}
                  <span className="block text-sm font-normal text-ink/70">{r.packageName}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}