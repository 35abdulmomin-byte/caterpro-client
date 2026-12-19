"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { Booking } from "@/components/BookingList";
import { Card, PageHeader, StatusBadge, btnPrimary, field } from "@/components/ui";
import { api } from "@/lib/api";

type Review = { rating: number; comment: string };

export default function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [b, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const [form, setForm] = useState({ rating: "5", comment: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api(`/api/bookings/${id}`).then((r) => setBooking(r.data)).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (b?.paymentStatus === "paid") {
      api(`/api/reviews/booking/${id}`).then((r) => setReview(r.data)).catch(() => {});
    }
  }, [b?.paymentStatus, id]);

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

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      await api("/api/reviews", "POST", { bookingId: id, rating: Number(form.rating), comment: form.comment });
      toast.success("Thank you for your review");
      setReview({ rating: Number(form.rating), comment: form.comment.trim() });
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (error) {
    return (
      <div className="p-10 text-center">
        <p className="text-xl font-bold text-leaf">{error}</p>
        <Link href="/dashboard/customer/bookings" className="mt-4 inline-block font-semibold text-chili underline">Back to my bookings</Link>
      </div>
    );
  }
  if (!b) return <div className="m-6 h-80 max-w-2xl animate-pulse rounded-2xl bg-leaf/10" role="status" aria-label="Loading" />;

  const awaiting = b.bookingStatus === "completed" && b.paymentStatus !== "paid";
  const rows = [
    ["Event", b.eventType],
    ["Date", b.eventDate],
    ["Location", b.location],
    ["Guests", b.guestCount],
    ["Price per person", `${b.packageSnapshot.pricePerPerson} BDT`],
    ["Special instructions", b.instructions || "None"],
    ["Included menu", b.packageSnapshot.menuItems.map((m) => m.name).join(", ")],
  ];

  return (
    <section className="p-4 sm:p-6">
      <Link href="/dashboard/customer/bookings" className="mb-3 inline-block text-sm font-semibold text-leaf underline">← Back to my bookings</Link>
      <PageHeader title={b.packageSnapshot.name} subtitle="Booking details" />

      <div className="grid max-w-4xl gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <dl className="divide-y divide-leaf/10">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="font-semibold text-ink/70">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card className="h-fit">
          <p className="text-sm text-ink/70">Total amount</p>
          <p className="text-3xl font-bold text-leaf">{b.totalAmount} BDT</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={b.bookingStatus} />
            <StatusBadge status={awaiting ? "awaiting_payment" : b.paymentStatus} />
          </div>
          {awaiting && (
            <button type="button" onClick={pay} disabled={paying} className={`${btnPrimary} mt-5 w-full !py-3`}>
              {paying ? "Opening payment..." : `Pay ${b.totalAmount} BDT`}
            </button>
          )}
          {b.bookingStatus !== "completed" && <p className="mt-4 text-sm text-ink/60">You can pay after the event is marked completed.</p>}
        </Card>
      </div>

      {b.paymentStatus === "paid" && (
        <Card className="mt-6 max-w-4xl">
          <h2 className="mb-3 text-xl font-bold text-leaf">Your review</h2>
          {review ? (
            <>
              <p className="text-2xl text-marigold" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
              <p className="mt-1">{review.comment}</p>
            </>
          ) : (
            <form onSubmit={submitReview} className="space-y-3">
              <label className="block text-sm font-medium">Rating
                <select className={`${field} mt-1 font-normal`} value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium">Comment
                <textarea required minLength={5} maxLength={500} rows={3} className={`${field} mt-1 font-normal`} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
              </label>
              <button disabled={sending} className={btnPrimary}>{sending ? "Sending..." : "Submit review"}</button>
            </form>
          )}
        </Card>
      )}
    </section>
  );
}