"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { HiBadgeCheck, HiLocationMarker, HiPhone, HiUsers } from "react-icons/hi";
import type { Package } from "@/components/PackageCard";
import { api } from "@/lib/api";

type MenuItem = { name: string; description: string; category: string; image: string };
type Details = Package & {
  additionalInfo: string;
  menuItems: MenuItem[];
  manager: { name: string; image?: string; businessName?: string; phone?: string; address?: string } | null;
};

const categoryOrder = ["Appetizer", "Main Course", "Dessert", "Beverage"];

export default function PackageDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<Details | null>(null);
  const [error, setError] = useState("");
  const [guests, setGuests] = useState("");

  useEffect(() => {
    api(`/api/packages/${id}`)
      .then((r) => {
        setItem(r.data);
        setGuests(String(r.data.minGuests));
      })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-bold text-leaf">{error}</h1>
        <Link href="/packages" className="mt-5 inline-block rounded-lg bg-leaf px-6 py-3 font-semibold text-white">Back to packages</Link>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse px-4 py-10">
        <div className="h-80 rounded-3xl bg-leaf/10" />
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="h-72 rounded-2xl bg-leaf/10 lg:col-span-2" />
          <div className="h-72 rounded-2xl bg-leaf/10" />
        </div>
      </div>
    );
  }

  const groups = item.menuItems.reduce<Record<string, MenuItem[]>>((acc, m) => {
    (acc[m.category] ||= []).push(m);
    return acc;
  }, {});
  const groupNames = Object.keys(groups).sort((a, b) => {
    const rank = (n: string) => (categoryOrder.includes(n) ? categoryOrder.indexOf(n) : 99);
    return rank(a) - rank(b);
  });

  const guestCount = Number(guests) || 0;
  const validGuests = guestCount >= item.minGuests;

  return (
    <>
      <section className="relative h-[22rem] overflow-hidden bg-leaf-dark sm:h-[26rem]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-leaf-dark via-leaf-dark/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-6xl px-4 pb-8 text-white">
            <span className="rounded-full bg-marigold px-3 py-1 text-sm font-semibold text-leaf-dark">{item.categoryName}</span>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-4xl font-bold sm:text-5xl">
              {item.name}
            </motion.h1>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-leaf">About this package</h2>
          <p className="mt-2 text-ink/80">{item.description}</p>
          {item.additionalInfo && (
            <p className="mt-4 rounded-xl bg-marigold/20 p-4 text-leaf-dark">{item.additionalInfo}</p>
          )}

          <h2 className="mb-5 mt-10 text-2xl font-bold text-leaf">What is on the menu</h2>
          <div className="space-y-8">
            {groupNames.map((group) => (
              <div key={group}>
                <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-chili">
                  <HiBadgeCheck /> {group}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {groups[group].map((m, i) => (
                    <motion.div
                      key={`${m.name}-${i}`}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="flex h-full gap-3 rounded-xl border border-leaf/10 bg-white p-3"
                    >
                      {m.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.image} alt={m.name} className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                      ) : (
                        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-leaf/10 text-2xl font-bold text-leaf">
                          {m.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div>
                        <h4 className="font-semibold text-leaf">{m.name}</h4>
                        <p className="text-sm text-ink/70">{m.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {item.manager && (
            <div className="mt-10 flex flex-wrap items-center gap-4 rounded-2xl border border-leaf/10 bg-white p-5">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-leaf text-2xl font-bold text-white">
                {item.manager.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.manager.image} alt={item.manager.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                ) : (
                  (item.manager.businessName || item.manager.name).charAt(0).toUpperCase()
                )}
              </span>
              <div>
                <p className="text-sm text-ink/60">Catered by</p>
                <h3 className="text-xl font-bold text-leaf">{item.manager.businessName || item.manager.name}</h3>
                {item.manager.phone && <p className="flex items-center gap-1 text-sm"><HiPhone /> {item.manager.phone}</p>}
                {item.manager.address && <p className="flex items-center gap-1 text-sm"><HiLocationMarker /> {item.manager.address}</p>}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-leaf/10 bg-white p-6 shadow-lg">
            <p className="text-sm text-ink/60">Price per person</p>
            <p className="text-4xl font-bold text-leaf">{item.pricePerPerson} <span className="text-lg font-semibold">BDT</span></p>
            <p className="mt-1 flex items-center gap-1 text-sm"><HiUsers /> Minimum {item.minGuests} guests</p>

            <label className="mt-5 block font-medium">
              Estimate your total
              <input
                type="number"
                min={item.minGuests}
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                aria-label="Number of guests"
                className="mt-1 w-full rounded-xl border border-leaf/25 px-4 py-3 outline-none focus:border-leaf focus:ring-2 focus:ring-marigold/60"
              />
            </label>

            <div className="mt-4 rounded-xl bg-leaf/5 p-4">
              {validGuests ? (
                <>
                  <p className="text-sm text-ink/70">{guestCount} guests × {item.pricePerPerson} BDT</p>
                  <p className="text-2xl font-bold text-leaf">{guestCount * item.pricePerPerson} BDT</p>
                </>
              ) : (
                <p className="text-sm text-chili">Enter at least {item.minGuests} guests.</p>
              )}
            </div>

            <Link href={`/packages/${item._id}/book`} className="mt-5 block rounded-xl bg-leaf py-3 text-center font-semibold text-white transition hover:-translate-y-0.5 hover:bg-leaf-dark">
              Book this package
            </Link>
            <p className="mt-3 text-center text-sm text-ink/60">No payment now. You pay after your event is completed.</p>
          </div>
        </aside>
      </section>
    </>
  );
}