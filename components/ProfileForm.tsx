"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";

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

  if (loading) return <p className="p-10 text-center">Loading...</p>;

  return (
    <section className="max-w-xl p-6">
      <h1 className="mb-6 text-3xl font-bold text-leaf">My profile</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">Full name
          <input required className={input} value={form.name} onChange={(e) => set("name", e.target.value)} />
        </label>
        <label className="block">Email
          <input disabled className={`${input} opacity-60`} value={form.email} />
        </label>
        <label className="block">Profile image URL
          <input type="url" className={input} value={form.image} onChange={(e) => set("image", e.target.value)} />
        </label>
        <label className="block">Contact number
          <input type="tel" className={input} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        </label>
        <label className="block">Address
          <input className={input} value={form.address} onChange={(e) => set("address", e.target.value)} />
        </label>

        {isManager && (
          <>
            <h2 className="pt-2 text-xl font-bold text-leaf">Business information</h2>
            <label className="block">Business name
              <input required className={input} value={form.businessName} onChange={(e) => set("businessName", e.target.value)} />
            </label>
            <label className="block">Business description
              <textarea className={input} value={form.businessDescription} onChange={(e) => set("businessDescription", e.target.value)} />
            </label>
            <label className="block">Business image URL
              <input type="url" className={input} value={form.businessImage} onChange={(e) => set("businessImage", e.target.value)} />
            </label>
          </>
        )}

        <button disabled={saving} className="rounded-lg bg-leaf px-6 py-2 font-semibold text-white disabled:opacity-60">
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </section>
  );
}