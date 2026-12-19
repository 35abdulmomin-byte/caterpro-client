"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { Booking } from "@/components/BookingList";
import { api } from "@/lib/api";

type Review = { rating: number; comment: string };

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";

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

      {b.paymentStatus === "paid" && (
        <div className="mt-8 rounded-lg bg-leaf/5 p-4">
          <h2 className="mb-3 text-xl font-bold text-leaf">Your review</h2>
          {review ? (
            <>
              <p className="text-marigold">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
              <p>{review.comment}</p>
            </>
          ) : (
            <form onSubmit={submitReview} className="space-y-3">
              <label className="block">Rating
                <select className={input} value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
                </select>
              </label>
              <label className="block">Comment
                <textarea required minLength={5} maxLength={500} className={input} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
              </label>
              <button disabled={sending} className="rounded-lg bg-leaf px-6 py-2 font-semibold text-white disabled:opacity-60">
                {sending ? "Sending..." : "Submit review"}
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}