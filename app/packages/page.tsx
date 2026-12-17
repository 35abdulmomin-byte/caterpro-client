"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PackageCard, { Package } from "@/components/PackageCard";
import { api } from "@/lib/api";

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";
const initial = { search: "", category: "", minPrice: "", maxPrice: "", sort: "" };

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

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-leaf">Catering packages</h1>
      <p className="mb-6">{result.total} packages available</p>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <input placeholder="Search by name" aria-label="Search by name" className={input} value={filters.search} onChange={(e) => change("search", e.target.value)} />
        <select aria-label="Category" className={input} value={filters.category} onChange={(e) => change("category", e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <input type="number" min="0" placeholder="Min price" aria-label="Minimum price" className={input} value={filters.minPrice} onChange={(e) => change("minPrice", e.target.value)} />
        <input type="number" min="0" placeholder="Max price" aria-label="Maximum price" className={input} value={filters.maxPrice} onChange={(e) => change("maxPrice", e.target.value)} />
        <select aria-label="Sort" className={input} value={filters.sort} onChange={(e) => change("sort", e.target.value)}>
          <option value="">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <button type="button" onClick={() => { setFilters(initial); setPage(1); }} className="rounded-lg border border-leaf py-2 font-semibold text-leaf">
          Clear filters
        </button>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => <div key={n} className="h-96 animate-pulse rounded-xl bg-leaf/10" />)}
        </div>
      ) : result.data.length === 0 ? (
        <p className="py-16 text-center">No packages found. Try clearing the filters.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.data.map((item) => <PackageCard key={item._id} item={item} />)}
        </div>
      )}

      {result.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-leaf px-4 py-2 disabled:opacity-40">Previous</button>
          <span>Page {page} of {result.totalPages}</span>
          <button type="button" disabled={page >= result.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-leaf px-4 py-2 disabled:opacity-40">Next</button>
        </div>
      )}
    </section>
  );
}