"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiTag } from "react-icons/hi";
import { Card, EmptyState, PageHeader, btnDanger, btnOutline, btnPrimary, field } from "@/components/ui";
import { api } from "@/lib/api";

type Category = { _id: string; name: string; description: string; image: string };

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
    <section className="p-4 sm:p-6">
      <PageHeader title="Catering categories" subtitle="Group packages by the kind of event they suit." />

      <Card className="mb-8 max-w-2xl">
        <h2 className="mb-4 text-lg font-bold text-leaf">{editId ? "Edit category" : "Add a category"}</h2>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <input required placeholder="Category name" aria-label="Category name" className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required placeholder="Short description" aria-label="Description" className={field} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input required placeholder="Image URL or path (for example /food-2.jpg)" aria-label="Image" className={field} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <div className="flex gap-3">
            <button disabled={saving} className={btnPrimary}>{saving ? "Saving..." : editId ? "Update category" : "Add category"}</button>
            {editId && <button type="button" onClick={reset} className={btnOutline}>Cancel</button>}
          </div>
        </form>
      </Card>

      {!categories ? (
        <div className="h-48 animate-pulse rounded-2xl bg-leaf/10" role="status" aria-label="Loading" />
      ) : categories.length === 0 ? (
        <EmptyState Icon={HiTag} title="No categories yet" text="Add your first category above." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((c) => (
            <article key={c._id} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-leaf/10 bg-white shadow-sm transition hover:shadow-lg">
              <div className="h-40 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt={c.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-lg font-bold text-leaf">{c.name}</h2>
                <p className="mb-4 line-clamp-2 text-ink/70">{c.description}</p>
                <div className="mt-auto flex gap-2">
                  <button
                    type="button"
                    className={`${btnOutline} !px-4 !py-1.5 text-sm`}
                    onClick={() => { setEditId(c._id); setForm({ name: c.name, description: c.description, image: c.image }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  >
                    Edit
                  </button>
                  <button type="button" className={btnDanger} onClick={() => handleDelete(c._id)}>Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}