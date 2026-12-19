"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PackageCard, { Package } from "@/components/PackageCard";
import Reveal from "@/components/Reveal";
import { api } from "@/lib/api";

export default function FeaturedPackages() {
  const [packages, setPackages] = useState<Package[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api("/api/packages?limit=6")
      .then((r) => setPackages(r.data))
      .catch(() => setFailed(true));
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <Reveal>
        <h2 className="text-3xl font-bold text-leaf">Featured catering packages</h2>
        <p className="mb-8 mt-2 text-ink/70">Popular menus from our verified catering partners.</p>
      </Reveal>

      {failed ? (
        <p className="py-10 text-center">Could not load packages right now. Please try again later.</p>
      ) : !packages ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => <div key={n} className="h-96 animate-pulse rounded-xl bg-leaf/10" />)}
        </div>
      ) : packages.length === 0 ? (
        <p className="py-10 text-center">No packages are available yet. Please check back soon.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((item, i) => (
            <Reveal key={item._id} delay={i * 0.08} className="h-full">
              <PackageCard item={item} />
            </Reveal>
          ))}
        </div>
      )}

      <div className="mt-10 text-center">
        <Link href="/packages" className="inline-block rounded-lg bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dark">
          View all packages
        </Link>
      </div>
    </section>
  );
}