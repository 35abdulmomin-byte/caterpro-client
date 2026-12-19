"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Avatar, Card, PageHeader, btnPrimary, field } from "@/components/ui";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const empty = {
  name: "", email: "", image: "", phone: "", address: "",
  businessName: "", businessDescription: "", businessImage: "", role: "",
};

export default function ProfileForm() {
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/api/profile")
      .then((r) => setForm({ ...empty, ...r.data }))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const set = (key: keyof typeof empty, value: string) => setForm({ ...form, [key]: value });
  const isManager = form.role === "manager";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Name is required");

    setSaving(true);
    try {
      const { error } = await authClient.updateUser({ name: form.name.trim(), image: form.image.trim() || null });
      if (error) throw new Error(error.message || "Could not update profile");
      await api("/api/profile", "PATCH", form);
      toast.success("Profile updated");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="m-6 h-72 max-w-2xl animate-pulse rounded-2xl bg-leaf/10" role="status" aria-label="Loading" />;
  }

  const label = "block text-sm font-medium";

  return (
    <section className="p-4 sm:p-6">
      <PageHeader title="My profile" subtitle="Keep your details up to date." />

      <Card className="mb-6 flex max-w-2xl items-center gap-4">
        <span className="scale-150 pr-2"><Avatar name={form.name || "?"} image={form.image} /></span>
        <div className="min-w-0">
          <p className="truncate text-xl font-bold text-leaf">{form.name}</p>
          <p className="truncate text-ink/70">{form.email}</p>
          <span className="mt-1 inline-block rounded-full bg-marigold px-3 py-0.5 text-xs font-semibold capitalize text-leaf-dark">{form.role}</span>
        </div>
      </Card>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-leaf">Personal information</h2>
          <label className={label}>Full name
            <input required className={`${field} mt-1 font-normal`} value={form.name} onChange={(e) => set("name", e.target.value)} />
          </label>
          <label className={label}>Email
            <input disabled className={`${field} mt-1 font-normal opacity-60`} value={form.email} />
          </label>
          <label className={label}>Profile image URL
            <input type="url" className={`${field} mt-1 font-normal`} value={form.image} onChange={(e) => set("image", e.target.value)} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Contact number
              <input type="tel" className={`${field} mt-1 font-normal`} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            </label>
            <label className={label}>Address
              <input className={`${field} mt-1 font-normal`} value={form.address} onChange={(e) => set("address", e.target.value)} />
            </label>
          </div>
        </Card>

        {isManager && (
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-leaf">Business information</h2>
            <label className={label}>Business name
              <input required className={`${field} mt-1 font-normal`} value={form.businessName} onChange={(e) => set("businessName", e.target.value)} />
            </label>
            <label className={label}>Business description
              <textarea rows={3} className={`${field} mt-1 font-normal`} value={form.businessDescription} onChange={(e) => set("businessDescription", e.target.value)} />
            </label>
            <label className={label}>Business image URL
              <input type="url" className={`${field} mt-1 font-normal`} value={form.businessImage} onChange={(e) => set("businessImage", e.target.value)} />
            </label>
          </Card>
        )}

        <button disabled={saving} className={btnPrimary}>{saving ? "Saving..." : "Save changes"}</button>
      </form>
    </section>
  );
}