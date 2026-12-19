"use client";

import { Fragment, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiClipboardList } from "react-icons/hi";
import { EmptyState, PageHeader, StatusBadge, TableWrap, btnDanger, btnOutline, cell, field, rowClass } from "@/components/ui";
import { api } from "@/lib/api";

type Booking = {
  _id: string; customerName: string; managerName?: string; phone: string; eventType: string;
  eventDate: string; location: string; guestCount: number; instructions: string; totalAmount: number;
  bookingStatus: string; paymentStatus: string;
  packageSnapshot: { name: string; pricePerPerson: number; menuItems: { name: string }[] };
};
type Manager = { _id: string; name: string; businessName?: string };

const initial = { search: "", manager: "", eventDate: "", bookingStatus: "", paymentStatus: "" };
const cancellable = ["pending", "confirmed", "preparation", "in_progress"];
const heads = ["Customer", "Manager", "Package", "Event date", "Total", "Booking", "Payment", "Actions"];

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

  return (
    <section className="p-4 sm:p-6">
      <PageHeader title="All bookings" subtitle="Search, filter and review every booking on the platform." />

      <div className="mb-5 grid gap-3 rounded-2xl border border-leaf/10 bg-white p-4 sm:grid-cols-3 xl:grid-cols-6">
        <input placeholder="Customer name" aria-label="Customer name" className={field} value={filters.search} onChange={(e) => set("search", e.target.value)} />
        <select aria-label="Manager" className={field} value={filters.manager} onChange={(e) => set("manager", e.target.value)}>
          <option value="">All managers</option>
          {managers.map((m) => <option key={m._id} value={m._id}>{m.businessName || m.name}</option>)}
        </select>
        <input type="date" aria-label="Event date" className={field} value={filters.eventDate} onChange={(e) => set("eventDate", e.target.value)} />
        <select aria-label="Booking status" className={field} value={filters.bookingStatus} onChange={(e) => set("bookingStatus", e.target.value)}>
          <option value="">Any booking status</option>
          {["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"].map((s) => (
            <option key={s} value={s}>{s.replace("_", " ")}</option>
          ))}
        </select>
        <select aria-label="Payment status" className={field} value={filters.paymentStatus} onChange={(e) => set("paymentStatus", e.target.value)}>
          <option value="">Any payment status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="awaiting">Awaiting payment</option>
        </select>
        <button type="button" onClick={() => setFilters(initial)} className={btnOutline}>Clear filters</button>
      </div>

      {!bookings ? (
        <div className="h-48 animate-pulse rounded-2xl bg-leaf/10" role="status" aria-label="Loading" />
      ) : bookings.length === 0 ? (
        <EmptyState Icon={HiClipboardList} title="No bookings found" text="Try clearing the filters." />
      ) : (
        <TableWrap heads={heads}>
          {bookings.map((b) => {
            const awaiting = b.bookingStatus === "completed" && b.paymentStatus !== "paid";
            return (
              <Fragment key={b._id}>
                <tr className={rowClass}>
                  <td className={`${cell} font-semibold`}>{b.customerName}</td>
                  <td className={cell}>{b.managerName}</td>
                  <td className={cell}>{b.packageSnapshot.name}</td>
                  <td className={cell}>{b.eventDate}</td>
                  <td className={`${cell} font-semibold`}>{b.totalAmount} BDT</td>
                  <td className={cell}><StatusBadge status={b.bookingStatus} /></td>
                  <td className={cell}><StatusBadge status={awaiting ? "awaiting_payment" : b.paymentStatus} /></td>
                  <td className={cell}>
                    <div className="flex gap-2">
                      <button type="button" className={`${btnOutline} !px-4 !py-1.5 text-sm`} onClick={() => setOpen(open === b._id ? "" : b._id)}>
                        {open === b._id ? "Hide" : "Details"}
                      </button>
                      {cancellable.includes(b.bookingStatus) && <button type="button" className={btnDanger} onClick={() => cancel(b)}>Cancel</button>}
                    </div>
                  </td>
                </tr>
                {open === b._id && (
                  <tr className="bg-leaf/5">
                    <td colSpan={heads.length} className="px-4 py-3 text-sm">
                      <p>{b.eventType} at {b.location}, {b.guestCount} guests, contact {b.phone}</p>
                      <p>{b.packageSnapshot.pricePerPerson} BDT per person</p>
                      <p>Menu: {b.packageSnapshot.menuItems.map((m) => m.name).join(", ")}</p>
                      <p>Instructions: {b.instructions || "None"}</p>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </TableWrap>
      )}
    </section>
  );
}