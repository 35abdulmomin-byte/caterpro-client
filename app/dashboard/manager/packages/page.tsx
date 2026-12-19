"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiCollection } from "react-icons/hi";
import { Card, EmptyState, ListSkeleton, PageHeader, StatusBadge, btnDanger, btnOutline, btnPrimary, field } from "@/components/ui";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type MenuItem = { name: string; image: string; description: string; category: string };
type Category = { _id: string; name: string };
type Package = {
  _id: string; name: string; description: string; categoryId: string; categoryName: string; image: string;
  pricePerPerson: number; minGuests: number; additionalInfo: string; isVisible: boolean; menuItems: MenuItem[];
};
type Field = "name" | "description" | "image" | "pricePerPerson" | "minGuests" | "additionalInfo";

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
    if (!window.confirm("Delete this package? Existing bookings keep their saved copy.")) return;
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
    <section className="p-4 sm:p-6">
      <PageHeader title="My packages" subtitle="Create menus with a fixed price per person." />

      <Card className="mb-10 max-w-3xl">
        <h2 className="mb-4 text-xl font-bold text-leaf">{editId ? "Edit package" : "Create a package"}</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(([key, label, type]) => (
              <label key={key} className={`block text-sm font-medium ${key === "description" || key === "additionalInfo" ? "sm:col-span-2" : ""}`}>
                {label}
                <input
                  type={type}
                  className={`${field} mt-1 font-normal`}
                  required={key !== "additionalInfo"}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </label>
            ))}
            <label className="block text-sm font-medium">
              Category
              <select required className={`${field} mt-1 font-normal`} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </label>
          </div>

          <h3 className="pt-3 text-lg font-bold text-leaf">Menu items</h3>
          {form.menuItems.map((item, i) => (
            <div key={i} className="grid gap-2 rounded-xl border border-leaf/15 bg-leaf/[0.03] p-3 sm:grid-cols-2">
              <input required placeholder="Item name" aria-label="Item name" className={field} value={item.name} onChange={(e) => updateItem(i, "name", e.target.value)} />
              <select aria-label="Food category" className={field} value={item.category} onChange={(e) => updateItem(i, "category", e.target.value)}>
                {["Appetizer", "Main Course", "Dessert", "Beverage"].map((c) => <option key={c}>{c}</option>)}
              </select>
              <input required placeholder="Short description" aria-label="Item description" className={field} value={item.description} onChange={(e) => updateItem(i, "description", e.target.value)} />
              <input type="url" placeholder="Image URL (optional)" aria-label="Item image URL" className={field} value={item.image} onChange={(e) => updateItem(i, "image", e.target.value)} />
              {form.menuItems.length > 1 && (
                <button type="button" className="text-left text-sm font-semibold text-chili" onClick={() => setForm({ ...form, menuItems: form.menuItems.filter((_, x) => x !== i) })}>
                  Remove item
                </button>
              )}
            </div>
          ))}
          <button type="button" className="font-semibold text-leaf underline" onClick={() => setForm({ ...form, menuItems: [...form.menuItems, { ...emptyItem }] })}>
            + Add menu item
          </button>

          <div className="flex gap-3 pt-2">
            <button disabled={saving} className={btnPrimary}>{saving ? "Saving..." : editId ? "Update package" : "Create package"}</button>
            {editId && <button type="button" onClick={reset} className={btnOutline}>Cancel</button>}
          </div>
        </form>
      </Card>

      <h2 className="mb-4 text-2xl font-bold text-leaf">Your packages</h2>
      {loading ? (
        <ListSkeleton count={2} />
      ) : packages.length === 0 ? (
        <EmptyState Icon={HiCollection} title="No packages yet" text="Create your first package using the form above." />
      ) : (
        <ul className="space-y-4">
          {packages.map((p) => (
            <li key={p._id}>
              <Card className="transition hover:shadow-md">
                <div className="flex flex-wrap gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={p.name} className="h-24 w-32 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-leaf">{p.name}</h3>
                      <StatusBadge status={p.isVisible ? "visible" : "hidden"} />
                    </div>
                    <p className="text-sm text-ink/70">{p.categoryName}, {p.pricePerPerson} BDT per person, minimum {p.minGuests} guests</p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" className={`${btnOutline} !px-4 !py-1.5 text-sm`} onClick={() => handleEdit(p)}>Edit</button>
                      <button type="button" className={btnDanger} onClick={() => handleDelete(p._id)}>Delete</button>
                    </div>
                  </div>
                </div>
                <details className="mt-3 rounded-xl bg-leaf/5 p-3 text-sm">
                  <summary className="cursor-pointer font-semibold text-leaf">Menu ({p.menuItems.length} items)</summary>
                  <ul className="mt-2 list-disc pl-5">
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