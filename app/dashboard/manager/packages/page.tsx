"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type MenuItem = { name: string; image: string; description: string; category: string };
type Category = { _id: string; name: string };
type Package = {
  _id: string; name: string; description: string; categoryId: string; image: string;
  pricePerPerson: number; minGuests: number; additionalInfo: string; menuItems: MenuItem[];
};
type Field = "name" | "description" | "image" | "pricePerPerson" | "minGuests" | "additionalInfo";

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";
const emptyItem: MenuItem = { name: "", image: "", description: "", category: "Main Course" };
const emptyForm = {
  name: "", description: "", categoryId: "", image: "",
  pricePerPerson: "", minGuests: "", additionalInfo: "", menuItems: [{ ...emptyItem }],
};
const fields: [Field, string, string][] = [
  ["name", "Package name", "text"],
  ["description", "Description", "text"],
  ["image", "Package image URL", "url"],
  ["pricePerPerson", "Price per person (BDT)", "number"],
  ["minGuests", "Minimum guests", "number"],
  ["additionalInfo", "Additional information", "text"],
];

export default function ManagerPackagesPage() {
  const { data: session, isPending } = authClient.useSession();
  const [packages, setPackages] = useState<Package[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const isManager = session?.user.role === "manager";

  async function load() {
    try {
      const [p, c] = await Promise.all([api("/api/packages/manage"), api("/api/categories")]);
      setPackages(p.data);
      setCategories(c.data);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isManager) load();
  }, [isManager]);

  function reset() {
    setForm(emptyForm);
    setEditId("");
  }

  function updateItem(index: number, key: keyof MenuItem, value: string) {
    setForm({ ...form, menuItems: form.menuItems.map((m, i) => (i === index ? { ...m, [key]: value } : m)) });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api(editId ? `/api/packages/${editId}` : "/api/packages", editId ? "PATCH" : "POST", form);
      toast.success(editId ? "Package updated" : "Package created");
      reset();
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(p: Package) {
    setEditId(p._id);
    setForm({ ...p, pricePerPerson: String(p.pricePerPerson), minGuests: String(p.minGuests) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this package?")) return;
    try {
      await api(`/api/packages/${id}`, "DELETE");
      toast.success("Package deleted");
      if (id === editId) reset();
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  if (isPending) return <p className="p-10 text-center">Loading...</p>;
  if (!isManager) return <p className="p-10 text-center">Only catering managers can view this page.</p>;

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-leaf">{editId ? "Edit package" : "Create package"}</h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        {fields.map(([key, label, type]) => (
          <input
            key={key} type={type} placeholder={label} aria-label={label} className={input}
            required={key !== "additionalInfo"} value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        ))}
        <select
          required aria-label="Category" className={input} value={form.categoryId}
          onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
        >
          <option value="">Select category</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>

        <h2 className="pt-3 text-xl font-semibold text-leaf">Menu items</h2>
        {form.menuItems.map((item, i) => (
          <div key={i} className="grid gap-2 rounded-lg border border-leaf/20 p-3 sm:grid-cols-2">
            <input required placeholder="Item name" className={input} value={item.name} onChange={(e) => updateItem(i, "name", e.target.value)} />
            <select aria-label="Food category" className={input} value={item.category} onChange={(e) => updateItem(i, "category", e.target.value)}>
              {["Appetizer", "Main Course", "Dessert", "Beverage"].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input required placeholder="Short description" className={input} value={item.description} onChange={(e) => updateItem(i, "description", e.target.value)} />
            <input type="url" placeholder="Image URL (optional)" className={input} value={item.image} onChange={(e) => updateItem(i, "image", e.target.value)} />
            {form.menuItems.length > 1 && (
              <button type="button" className="text-left text-chili" onClick={() => setForm({ ...form, menuItems: form.menuItems.filter((_, x) => x !== i) })}>
                Remove item
              </button>
            )}
          </div>
        ))}
        <button type="button" className="font-semibold text-leaf" onClick={() => setForm({ ...form, menuItems: [...form.menuItems, { ...emptyItem }] })}>
          + Add menu item
        </button>

        <div className="flex gap-3">
          <button disabled={saving} className="rounded-lg bg-leaf px-6 py-2 font-semibold text-white disabled:opacity-60">
            {saving ? "Saving..." : editId ? "Update package" : "Create package"}
          </button>
          {editId && <button type="button" onClick={reset} className="rounded-lg border border-leaf px-6 py-2">Cancel</button>}
        </div>
      </form>

      <h2 className="mb-3 mt-10 text-2xl font-bold text-leaf">My packages</h2>
      {loading && <p>Loading...</p>}
      {!loading && packages.length === 0 && <p>No packages yet.</p>}
      <ul className="space-y-3">
        {packages.map((p) => (
          <li key={p._id} className="rounded-lg border border-leaf/20 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold">{p.name} ({p.pricePerPerson} BDT per person)</p>
              <div className="flex gap-4">
                <button type="button" onClick={() => handleEdit(p)} className="text-leaf">Edit</button>
                <button type="button" onClick={() => handleDelete(p._id)} className="text-chili">Delete</button>
              </div>
            </div>
            <p className="text-sm text-ink/70">Menu: {p.menuItems.map((m) => m.name).join(", ")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}