"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { Booking } from "@/components/BookingList";
import { api } from "@/lib/api";

export default function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [b, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    api(`/api/bookings/${id}`).then((r) => setBooking(r.data)).catch((e) => setError(e.message));
  }, [id]);

  async function pay() {
    setPaying(true);
    try {
      const r = await api("/api/payments/checkout", "POST", { bookingId: id });
      window.location.assign(r.url);
    } catch (e) {
      toast.error((e as Error).message);
      setPaying(false);
    }
  }

  if (error) return <p className="py-20 text-center">{error}</p>;
  if (!b) return <p className="py-20 text-center">Loading...</p>;

  const rows = [
    ["Event", b.eventType],
    ["Date", b.eventDate],
    ["Location", b.location],
    ["Guests", b.guestCount],
    ["Price per person", `${b.packageSnapshot.pricePerPerson} BDT`],
    ["Total", `${b.totalAmount} BDT`],
    ["Booking status", b.bookingStatus.replace("_", " ")],
    ["Payment status", b.paymentStatus],
    ["Instructions", b.instructions || "None"],
    ["Menu", b.packageSnapshot.menuItems.map((m) => m.name).join(", ")],
  ];

  return (
    <section className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-leaf">{b.packageSnapshot.name}</h1>
      <dl className="divide-y divide-leaf/10 rounded-lg bg-white p-4">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="font-semibold">{label}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
      {b.bookingStatus === "completed" && b.paymentStatus !== "paid" && (
        <button type="button" onClick={pay} disabled={paying} className="mt-6 w-full rounded-lg bg-leaf py-3 font-semibold text-white disabled:opacity-60">
          {paying ? "Opening payment..." : `Pay ${b.totalAmount} BDT`}
        </button>
      )}
    </section>
  );
}