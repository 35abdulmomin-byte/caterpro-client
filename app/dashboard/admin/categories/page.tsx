"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type Category = { _id: string; name: string; description: string; image: string };

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";
const empty = { name: "", description: "", image: "" };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const r = await api("/api/categories");
      setCategories(r.data);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function reset() {
    setForm(empty);
    setEditId("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api(editId ? `/api/categories/${editId}` : "/api/categories", editId ? "PATCH" : "POST", form);
      toast.success(editId ? "Category updated" : "Category created");
      reset();
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this category?")) return;
    try {
      await api(`/api/categories/${id}`, "DELETE");
      toast.success("Category deleted");
      if (id === editId) reset();
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <section className="p-6">
      <h1 className="mb-5 text-3xl font-bold text-leaf">Catering categories</h1>

      <form onSubmit={handleSubmit} className="mb-8 grid max-w-xl gap-3">
        <input required placeholder="Category name" aria-label="Category name" className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input required placeholder="Description" aria-label="Description" className={input} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input required type="url" placeholder="Image URL" aria-label="Image URL" className={input} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <div className="flex gap-3">
          <button disabled={saving} className="rounded-lg bg-leaf px-6 py-2 font-semibold text-white disabled:opacity-60">
            {saving ? "Saving..." : editId ? "Update category" : "Add category"}
          </button>
          {editId && <button type="button" onClick={reset} className="rounded-lg border border-leaf px-6 py-2">Cancel</button>}
        </div>
      </form>

      {!categories ? <p>Loading...</p> : categories.length === 0 ? <p>No categories yet.</p> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((c) => (
            <article key={c._id} className="flex h-full flex-col overflow-hidden rounded-xl border border-leaf/10 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt={c.name} className="h-36 w-full object-cover" />
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-lg font-bold text-leaf">{c.name}</h2>
                <p className="mb-3 text-ink/70">{c.description}</p>
                <div className="mt-auto flex gap-4">
                  <button type="button" className="text-leaf" onClick={() => { setEditId(c._id); setForm({ name: c.name, description: c.description, image: c.image }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                  <button type="button" className="text-chili" onClick={() => handleDelete(c._id)}>Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}