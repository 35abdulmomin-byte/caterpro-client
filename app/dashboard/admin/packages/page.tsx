"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type Package = {
  _id: string; name: string; description: string; categoryName: string; pricePerPerson: number;
  minGuests: number; isVisible: boolean; menuItems: { name: string; category: string }[];
};

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";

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
    <section className="p-6">
      <h1 className="mb-1 text-3xl font-bold text-leaf">All packages</h1>
      <p className="mb-4">{list.length} packages</p>

      <div className="mb-5 grid max-w-xl gap-3 sm:grid-cols-2">
        <input placeholder="Search by name" aria-label="Search by name" className={input} value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Category" className={input} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {!packages ? <p>Loading...</p> : list.length === 0 ? <p>No packages found.</p> : (
        <ul className="space-y-3">
          {list.map((p) => (
            <li key={p._id} className="rounded-lg border border-leaf/10 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-sm text-ink/70">{p.categoryName}, {p.pricePerPerson} BDT per person, min {p.minGuests} guests</p>
                  <p className="text-sm">Visibility: <b>{p.isVisible ? "Visible" : "Hidden"}</b></p>
                </div>
                <div className="flex gap-4">
                  <button type="button" className="text-leaf" onClick={() => toggle(p)}>{p.isVisible ? "Hide" : "Show"}</button>
                  <button type="button" className="text-chili" onClick={() => remove(p)}>Remove</button>
                </div>
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer text-leaf">Menu items ({p.menuItems.length})</summary>
                <p className="mt-1 text-sm">{p.description}</p>
                <ul className="mt-1 list-disc pl-5 text-sm">
                  {p.menuItems.map((m, i) => <li key={i}>{m.name} ({m.category})</li>)}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}