"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";
const initial = { eventType: "", eventDate: "", location: "", phone: "", guestCount: "", instructions: "" };
const fields = [
  ["eventType", "Event type (e.g. Wedding)", "text"],
  ["eventDate", "Event date", "date"],
  ["location", "Event location", "text"],
  ["phone", "Contact number", "tel"],
  ["guestCount", "Number of guests", "number"],
] as const;

export default function BookPackagePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [pkg, setPkg] = useState<{ name: string; pricePerPerson: number; minGuests: number } | null>(null);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api(`/api/packages/${id}`).then((r) => setPkg(r.data)).catch((e) => toast.error(e.message));
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/bookings", "POST", { ...form, packageId: id });
      toast.success("Booking request sent");
      router.push(`/packages/${id}`);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (isPending || !pkg) return <p className="py-20 text-center">Loading...</p>;
  if (!session) return <p className="py-20 text-center">Please <Link href="/login" className="text-chili">login</Link> to book.</p>;
  if (session.user.role !== "customer") return <p className="py-20 text-center">Only customers can book packages.</p>;

  return (
    <section className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold text-leaf">Book {pkg.name}</h1>
      <p className="mb-6">{pkg.pricePerPerson} BDT per person, minimum {pkg.minGuests} guests</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        {fields.map(([key, label, type]) => (
          <label key={key} className="block">
            {label}
            <input required type={type} min={key === "guestCount" ? pkg.minGuests : undefined} className={input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <label className="block">
          Special requirements
          <textarea className={input} value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} />
        </label>
        <p className="text-xl font-semibold">Total: {pkg.pricePerPerson * (Number(form.guestCount) || 0)} BDT</p>
        <button disabled={saving} className="w-full rounded-lg bg-leaf py-2 font-semibold text-white disabled:opacity-60">
          {saving ? "Sending..." : "Send booking request"}
        </button>
      </form>
    </section>
  );
}