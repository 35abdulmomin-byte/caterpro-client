"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Package } from "@/components/PackageCard";
import { api } from "@/lib/api";

type Details = Package & {
  additionalInfo: string;
  menuItems: { name: string; description: string; category: string; image: string }[];
  manager: { name: string; businessName?: string; phone?: string; address?: string } | null;
};

export default function PackageDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<Details | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/api/packages/${id}`).then((r) => setItem(r.data)).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="py-20 text-center">{error} <Link href="/packages" className="text-chili">Back to packages</Link></p>;
  if (!item) return <p className="py-20 text-center">Loading...</p>;

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.image} alt={item.name} className="h-72 w-full rounded-xl object-cover" />
      <p className="mt-5 font-medium text-chili">{item.categoryName}</p>
      <h1 className="text-4xl font-bold text-leaf">{item.name}</h1>
      <p className="mt-2">{item.description}</p>
      <p className="mt-4 text-xl font-semibold">{item.pricePerPerson} BDT per person</p>
      <p>Minimum {item.minGuests} guests</p>

      <h2 className="mb-3 mt-8 text-2xl font-bold text-leaf">What’s on the menu</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {item.menuItems.map((m, i) => (
          <div key={i} className="flex gap-3 rounded-lg border border-leaf/10 bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {m.image && <img src={m.image} alt={m.name} className="h-20 w-20 rounded object-cover" />}
            <div>
              <h3 className="font-semibold">{m.name}</h3>
              <p className="text-sm text-chili">{m.category}</p>
              <p className="text-sm text-ink/70">{m.description}</p>
            </div>
          </div>
        ))}
      </div>

      {item.additionalInfo && <p className="mt-6">{item.additionalInfo}</p>}
      {item.manager && (
        <div className="mt-6 rounded-lg bg-leaf/5 p-4">
          <h2 className="text-lg font-bold text-leaf">{item.manager.businessName || item.manager.name}</h2>
          {item.manager.phone && <p>{item.manager.phone}</p>}
          {item.manager.address && <p>{item.manager.address}</p>}
        </div>
      )}

      <Link href={`/packages/${item._id}/book`} className="mt-8 inline-block rounded-lg bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dark">
        Book this package
      </Link>
    </section>
  );
}