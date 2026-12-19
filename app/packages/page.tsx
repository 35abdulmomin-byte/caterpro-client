"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { HiSearch, HiX } from "react-icons/hi";
import PackageCard, { Package } from "@/components/PackageCard";
import { api } from "@/lib/api";

const input =
  "w-full rounded-xl border border-leaf/25 bg-white px-4 py-3 outline-none transition focus:border-leaf focus:ring-2 focus:ring-marigold/60";
const initial = { search: "", category: "", minPrice: "", maxPrice: "", sort: "" };
const sortLabels: Record<string, string> = { price_asc: "Price: low to high", price_desc: "Price: high to low" };

export default function PackagesPage() {
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<{ data: Package[]; total: number; totalPages: number }>({ data: [], total: 0, totalPages: 0 });
  const [categories, setCategories] = useState<{ _id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/api/categories").then((r) => setCategories(r.data)).catch(() => toast.error("Could not load categories"));
  }, []);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams({ ...filters, page: String(page) });
        const r = await api(`/api/packages?${query}`);
        if (!ignore) setResult(r);
      } catch (error) {
        if (!ignore) toast.error((error as Error).message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [filters, page]);

  function change(key: keyof typeof initial, value: string) {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  }

  function goTo(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const categoryName = categories.find((c) => c._id === filters.category)?.name;
  const chips = [
    filters.search && { label: `Search: ${filters.search}`, clear: () => change("search", "") },
    filters.category && { label: categoryName || "Category", clear: () => change("category", "") },
    filters.minPrice && { label: `From ${filters.minPrice} BDT`, clear: () => change("minPrice", "") },
    filters.maxPrice && { label: `Up to ${filters.maxPrice} BDT`, clear: () => change("maxPrice", "") },
    filters.sort && { label: sortLabels[filters.sort], clear: () => change("sort", "") },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const first = Math.max(1, Math.min(page - 2, result.totalPages - 4));
  const pages = Array.from({ length: Math.min(5, result.totalPages) }, (_, i) => first + i);

  return (
    <>
      <section className="bg-leaf-dark text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-bold sm:text-5xl">
            Catering packages
          </motion.h1>
          <p className="mt-3 max-w-xl text-white/80">Compare menus and fixed per person prices from verified catering partners.</p>
          <p className="mt-4 inline-block rounded-full bg-marigold px-4 py-1 font-semibold text-leaf-dark">
            {result.total} {result.total === 1 ? "package" : "packages"} available
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="-mt-16 mb-6 rounded-2xl border border-leaf/10 bg-white p-4 shadow-lg">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-ink/50" />
              <input
                placeholder="Search by package name"
                aria-label="Search by package name"
                className={`${input} pl-11`}
                value={filters.search}
                onChange={(e) => change("search", e.target.value)}
              />
            </div>
            <select aria-label="Category" className={input} value={filters.category} onChange={(e) => change("category", e.target.value)}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <input type="number" min="0" placeholder="Min price" aria-label="Minimum price" className={input} value={filters.minPrice} onChange={(e) => change("minPrice", e.target.value)} />
            <input type="number" min="0" placeholder="Max price" aria-label="Maximum price" className={input} value={filters.maxPrice} onChange={(e) => change("maxPrice", e.target.value)} />
            <select aria-label="Sort" className={input} value={filters.sort} onChange={(e) => change("sort", e.target.value)}>
              <option value="">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.clear}
                  className="flex items-center gap-1 rounded-full bg-leaf/10 px-3 py-1 text-sm font-medium text-leaf transition hover:bg-chili/10 hover:text-chili"
                >
                  {chip.label} <HiX />
                </button>
              ))}
              <button type="button" onClick={() => { setFilters(initial); setPage(1); }} className="px-2 text-sm font-semibold text-chili underline">
                Clear filters
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => <div key={n} className="h-[26rem] animate-pulse rounded-2xl bg-leaf/10" />)}
          </div>
        ) : result.data.length === 0 ? (
          <div className="py-20 text-center">
            <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-leaf/10 text-3xl text-leaf"><HiSearch /></span>
            <h2 className="text-2xl font-bold text-leaf">No packages found</h2>
            <p className="mt-1 text-ink/70">Try a different search or clear your filters.</p>
            <button type="button" onClick={() => { setFilters(initial); setPage(1); }} className="mt-5 rounded-lg bg-leaf px-6 py-2 font-semibold text-white hover:bg-leaf-dark">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((item, i) => (
              <motion.div key={item._id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.4 }} className="h-full">
                <PackageCard item={item} />
              </motion.div>
            ))}
          </div>
        )}

        {result.totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <button type="button" disabled={page === 1} onClick={() => goTo(page - 1)} className="rounded-lg border border-leaf/30 px-4 py-2 font-medium disabled:opacity-40">
              Previous
            </button>
            {pages.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => goTo(n)}
                aria-current={n === page ? "page" : undefined}
                className={`h-10 w-10 rounded-lg font-semibold ${n === page ? "bg-leaf text-white" : "border border-leaf/30 hover:bg-leaf/10"}`}
              >
                {n}
              </button>
            ))}
            <button type="button" disabled={page >= result.totalPages} onClick={() => goTo(page + 1)} className="rounded-lg border border-leaf/30 px-4 py-2 font-medium disabled:opacity-40">
              Next
            </button>
          </nav>
        )}
      </section>
    </>
  );
}