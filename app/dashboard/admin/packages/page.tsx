"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiCollection, HiSearch } from "react-icons/hi";
import { Card, EmptyState, ListSkeleton, PageHeader, StatusBadge, btnDanger, btnOutline, field } from "@/components/ui";
import { api } from "@/lib/api";

type Package = {
  _id: string; name: string; description: string; image: string; categoryName: string;
  pricePerPerson: number; minGuests: number; isVisible: boolean; menuItems: { name: string; category: string }[];
};

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<Package[] | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  async function load() {
    try {
      const r = await api("/api/packages/manage");
      setPackages(r.data);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggle(p: Package) {
    try {
      await api(`/api/admin/packages/${p._id}/visibility`, "PATCH", { isVisible: !p.isVisible });
      toast.success(p.isVisible ? "Package hidden" : "Package visible");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  async function remove(p: Package) {
    if (!window.confirm(`Remove "${p.name}"? Existing bookings will keep their saved copy.`)) return;
    try {
      await api(`/api/packages/${p._id}`, "DELETE");
      toast.success("Package removed");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  const categories = [...new Set((packages || []).map((p) => p.categoryName))];
  const list = (packages || []).filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) && (!category || p.categoryName === category)
  );

  return (
    <section className="p-4 sm:p-6">
      <PageHeader title="All packages" subtitle={`${list.length} ${list.length === 1 ? "package" : "packages"} on the platform`} />

      <div className="mb-5 grid max-w-xl gap-3 sm:grid-cols-2">
        <div className="relative">
          <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-ink/50" />
          <input placeholder="Search by name" aria-label="Search by name" className={`${field} pl-11`} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select aria-label="Category" className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {!packages ? (
        <ListSkeleton />
      ) : list.length === 0 ? (
        <EmptyState Icon={HiCollection} title="No packages found" text="Packages created by managers will appear here." />
      ) : (
        <ul className="space-y-4">
          {list.map((p) => (
            <li key={p._id}>
              <Card className="transition hover:shadow-md">
                <div className="flex flex-wrap gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={p.name} className="h-24 w-32 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-leaf">{p.name}</h2>
                      <StatusBadge status={p.isVisible ? "visible" : "hidden"} />
                    </div>
                    <p className="text-sm text-ink/70">{p.categoryName}, {p.pricePerPerson} BDT per person, minimum {p.minGuests} guests</p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" className={`${btnOutline} !px-4 !py-1.5 text-sm`} onClick={() => toggle(p)}>{p.isVisible ? "Hide" : "Show"}</button>
                      <button type="button" className={btnDanger} onClick={() => remove(p)}>Remove</button>
                    </div>
                  </div>
                </div>
                <details className="mt-3 rounded-xl bg-leaf/5 p-3 text-sm">
                  <summary className="cursor-pointer font-semibold text-leaf">Menu items ({p.menuItems.length})</summary>
                  <p className="mt-2">{p.description}</p>
                  <ul className="mt-1 list-disc pl-5">
                    {p.menuItems.map((m, i) => <li key={i}>{m.name} ({m.category})</li>)}
                  </ul>
                </details>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}