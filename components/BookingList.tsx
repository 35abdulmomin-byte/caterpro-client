"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

export type Booking = {
  _id: string; customerName: string; eventType: string; eventDate: string; location: string;
  phone: string; guestCount: number; instructions: string; totalAmount: number;
  bookingStatus: string; paymentStatus: string;
  packageSnapshot: { name: string; pricePerPerson: number; menuItems: { name: string }[] };
};

const nextStep: Record<string, [string, string][]> = {
  pending: [["confirmed", "Accept"], ["rejected", "Reject"]],
  confirmed: [["preparation", "Start preparation"]],
  preparation: [["in_progress", "Start service"]],
  in_progress: [["completed", "Mark completed"]],
};

export default function BookingList({ role, eventsOnly = false }: { role: "customer" | "manager"; eventsOnly?: boolean }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  async function load() {
    try {
      const r = await api("/api/bookings");
      setBookings(r.data);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function update(id: string, path: string, body: unknown, question: string) {
    if (!window.confirm(question)) return;
    setBusy(id);
    try {
      await api(`/api/bookings/${id}/${path}`, "PATCH", body);
      toast.success("Booking updated");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy("");
    }
  }

  const list = eventsOnly
    ? bookings.filter((b) => ["confirmed", "preparation", "in_progress", "completed"].includes(b.bookingStatus))
    : bookings;

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-leaf">{eventsOnly ? "Confirmed events" : "Bookings"}</h1>
      {loading && <p>Loading...</p>}
      {!loading && list.length === 0 && <p>Nothing here yet.</p>}
      <ul className="space-y-4">
        {list.map((b) => (
          <li key={b._id} className="rounded-lg border border-leaf/20 bg-white p-4">
            <h2 className="text-xl font-bold text-leaf">{b.packageSnapshot.name}</h2>
            {role === "manager" && <p>Customer: {b.customerName}, {b.phone}</p>}
            <p>{b.eventType} on {b.eventDate} at {b.location}</p>
            <p>{b.guestCount} guests, total {b.totalAmount} BDT</p>
            <p>Booking: <b>{b.bookingStatus.replace("_", " ")}</b>, payment: <b>{b.paymentStatus}</b></p>
            {role === "manager" && (
              <details className="mt-2">
                <summary className="cursor-pointer text-leaf">Menu and requirements</summary>
                <p>{b.packageSnapshot.pricePerPerson} BDT per person</p>
                <p>{b.packageSnapshot.menuItems.map((m) => m.name).join(", ")}</p>
                <p>{b.instructions || "No special requirements"}</p>
              </details>
            )}
            <div className="mt-3 flex flex-wrap gap-3">
              {role === "customer" && (
                <Link href={`/dashboard/customer/bookings/${b._id}`} className="text-leaf underline">View details</Link>
              )}
              {role === "customer" && b.bookingStatus === "pending" && (
                <button type="button" disabled={busy === b._id} onClick={() => update(b._id, "cancel", undefined, "Cancel this booking?")} className="text-chili">
                  Cancel booking
                </button>
              )}
              {role === "manager" && nextStep[b.bookingStatus]?.map(([status, label]) => (
                <button key={status} type="button" disabled={busy === b._id} onClick={() => update(b._id, "status", { status }, `${label}?`)} className="rounded-lg border border-leaf px-3 py-1 font-semibold text-leaf disabled:opacity-50">
                  {label}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}