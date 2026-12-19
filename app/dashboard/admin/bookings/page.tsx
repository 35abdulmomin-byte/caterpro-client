"use client";

import { Fragment, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type Booking = {
  _id: string; customerName: string; managerName?: string; phone: string; eventType: string;
  eventDate: string; location: string; guestCount: number; instructions: string; totalAmount: number;
  bookingStatus: string; paymentStatus: string;
  packageSnapshot: { name: string; pricePerPerson: number; menuItems: { name: string }[] };
};
type Manager = { _id: string; name: string; businessName?: string };

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";
const initial = { search: "", manager: "", eventDate: "", bookingStatus: "", paymentStatus: "" };
const cancellable = ["pending", "confirmed", "preparation", "in_progress"];

export default function AdminBookingsPage() {
  const [filters, setFilters] = useState(initial);
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [open, setOpen] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api("/api/admin/users?role=manager").then((r) => setManagers(r.data)).catch((e) => toast.error(e.message));
  }, []);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      api(`/api/admin/bookings?${new URLSearchParams(filters)}`)
        .then((r) => !ignore && setBookings(r.data))
        .catch((e) => toast.error(e.message));
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [filters, reload]);

  async function cancel(b: Booking) {
    if (!window.confirm(`Cancel the booking of ${b.customerName}?`)) return;
    try {
      await api(`/api/admin/bookings/${b._id}/cancel`, "PATCH");
      toast.success("Booking cancelled");
      setReload((n) => n + 1);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  const set = (key: keyof typeof initial, value: string) => setFilters({ ...filters, [key]: value });
  const heads = ["Customer", "Manager", "Package", "Event date", "Total", "Booking", "Payment", "Actions"];

  return (
    <section className="p-6">
      <h1 className="mb-4 text-3xl font-bold text-leaf">All bookings</h1>

      <div className="mb-5 grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <input placeholder="Customer name" aria-label="Customer name" className={input} value={filters.search} onChange={(e) => set("search", e.target.value)} />
        <select aria-label="Manager" className={input} value={filters.manager} onChange={(e) => set("manager", e.target.value)}>
          <option value="">All managers</option>
          {managers.map((m) => <option key={m._id} value={m._id}>{m.businessName || m.name}</option>)}
        </select>
        <input type="date" aria-label="Event date" className={input} value={filters.eventDate} onChange={(e) => set("eventDate", e.target.value)} />
        <select aria-label="Booking status" className={input} value={filters.bookingStatus} onChange={(e) => set("bookingStatus", e.target.value)}>
          <option value="">Any booking status</option>
          {["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"].map((s) => (
            <option key={s} value={s}>{s.replace("_", " ")}</option>
          ))}
        </select>
        <select aria-label="Payment status" className={input} value={filters.paymentStatus} onChange={(e) => set("paymentStatus", e.target.value)}>
          <option value="">Any payment status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="awaiting">Awaiting payment</option>
        </select>
        <button type="button" onClick={() => setFilters(initial)} className="rounded-lg border border-leaf py-2 font-semibold text-leaf">Clear filters</button>
      </div>

      {!bookings ? <p>Loading...</p> : bookings.length === 0 ? <p>No bookings found.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max bg-white text-left">
            <thead><tr>{heads.map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
            <tbody>
              {bookings.map((b) => (
                <Fragment key={b._id}>
                  <tr className="border-t border-leaf/10">
                    <td className="p-3">{b.customerName}</td>
                    <td className="p-3">{b.managerName}</td>
                    <td className="p-3">{b.packageSnapshot.name}</td>
                    <td className="p-3">{b.eventDate}</td>
                    <td className="p-3">{b.totalAmount} BDT</td>
                    <td className="p-3">{b.bookingStatus.replace("_", " ")}</td>
                    <td className="p-3">{b.bookingStatus === "completed" && b.paymentStatus !== "paid" ? "awaiting payment" : b.paymentStatus}</td>
                    <td className="flex gap-4 p-3">
                      <button type="button" className="text-leaf" onClick={() => setOpen(open === b._id ? "" : b._id)}>{open === b._id ? "Hide" : "Details"}</button>
                      {cancellable.includes(b.bookingStatus) && <button type="button" className="text-chili" onClick={() => cancel(b)}>Cancel</button>}
                    </td>
                  </tr>
                  {open === b._id && (
                    <tr className="bg-leaf/5">
                      <td colSpan={heads.length} className="p-3 text-sm">
                        <p>{b.eventType} at {b.location}, {b.guestCount} guests, contact {b.phone}</p>
                        <p>{b.packageSnapshot.pricePerPerson} BDT per person</p>
                        <p>Menu: {b.packageSnapshot.menuItems.map((m) => m.name).join(", ")}</p>
                        <p>Instructions: {b.instructions || "None"}</p>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}