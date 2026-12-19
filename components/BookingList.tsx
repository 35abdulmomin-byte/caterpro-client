"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiCalendar, HiClipboardList, HiLocationMarker, HiUsers } from "react-icons/hi";
import { Card, EmptyState, ListSkeleton, PageHeader, StatusBadge } from "@/components/ui";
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

const steps = [
  ["confirmed", "Confirmed"],
  ["preparation", "Preparation"],
  ["in_progress", "In progress"],
  ["completed", "Completed"],
];

const groups: Record<string, string[]> = {
  pending: ["pending"],
  active: ["confirmed", "preparation", "in_progress"],
  completed: ["completed"],
  closed: ["rejected", "cancelled"],
};

const tabs = [
  ["all", "All"],
  ["pending", "Pending"],
  ["active", "Active"],
  ["completed", "Completed"],
  ["closed", "Closed"],
];

function Progress({ status }: { status: string }) {
  const index = steps.findIndex(([key]) => key === status);
  if (index < 0) return null;

  return (
    <ol className="mt-4 flex items-center" aria-label="Event progress">
      {steps.map(([key, label], i) => (
        <li key={key} className="flex flex-1 items-center last:flex-none">
          <span className="flex flex-col items-center gap-1">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                i <= index ? "bg-leaf text-white" : "bg-leaf/10 text-ink/50"
              } ${i === index ? "ring-4 ring-marigold/50" : ""}`}
            >
              {i < index ? "✓" : i + 1}
            </span>
            <span className={`hidden text-xs sm:block ${i <= index ? "font-semibold text-leaf" : "text-ink/50"}`}>{label}</span>
          </span>
          {i < steps.length - 1 && <span className={`mx-1 h-0.5 flex-1 ${i < index ? "bg-leaf" : "bg-leaf/15"}`} />}
        </li>
      ))}
    </ol>
  );
}

export default function BookingList({ role, eventsOnly = false }: { role: "customer" | "manager"; eventsOnly?: boolean }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [tab, setTab] = useState("all");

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

  const base = eventsOnly ? bookings.filter((b) => steps.some(([key]) => key === b.bookingStatus)) : bookings;
  const list = tab === "all" ? base : base.filter((b) => groups[tab].includes(b.bookingStatus));
  const visibleTabs = eventsOnly ? tabs.filter(([key]) => ["all", "active", "completed"].includes(key)) : tabs;
  const count = (key: string) => (key === "all" ? base.length : base.filter((b) => groups[key].includes(b.bookingStatus)).length);

  const title = eventsOnly ? "Confirmed events" : role === "manager" ? "Booking requests" : "My bookings";
  const subtitle = eventsOnly
    ? "Update the progress of each event as you go."
    : role === "manager"
      ? "Review requests from customers and accept or reject them."
      : "Track your catering requests and events.";

  return (
    <section className="p-4 sm:p-6">
      <PageHeader title={title} subtitle={subtitle} />

      <div className="mb-5 flex flex-wrap gap-2" role="tablist">
        {visibleTabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              tab === key ? "bg-leaf text-white" : "bg-white text-ink hover:bg-leaf/10"
            }`}
          >
            {label} <span className="opacity-70">({count(key)})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <ListSkeleton />
      ) : list.length === 0 ? (
        <EmptyState Icon={HiClipboardList} title="Nothing here yet" text="Bookings that match this view will appear here." />
      ) : (
        <ul className="space-y-4">
          {list.map((b) => {
            const awaiting = b.bookingStatus === "completed" && b.paymentStatus !== "paid";
            return (
              <li key={b._id}>
                <Card className="transition hover:shadow-md">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-leaf">{b.packageSnapshot.name}</h2>
                      {role === "manager" && <p className="text-sm text-ink/70">{b.customerName}, {b.phone}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <StatusBadge status={b.bookingStatus} />
                      <StatusBadge status={awaiting ? "awaiting_payment" : b.paymentStatus} />
                    </div>
                  </div>

                  <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <p className="flex items-center gap-2"><HiCalendar className="text-lg text-leaf" /> {b.eventDate} ({b.eventType})</p>
                    <p className="flex items-center gap-2"><HiLocationMarker className="text-lg text-leaf" /> {b.location}</p>
                    <p className="flex items-center gap-2"><HiUsers className="text-lg text-leaf" /> {b.guestCount} guests</p>
                    <p className="font-bold text-leaf">{b.totalAmount} BDT</p>
                  </div>

                  <Progress status={b.bookingStatus} />

                  {role === "manager" && (
                    <details className="mt-4 rounded-xl bg-leaf/5 p-3 text-sm">
                      <summary className="cursor-pointer font-semibold text-leaf">Menu and requirements</summary>
                      <p className="mt-2">{b.packageSnapshot.pricePerPerson} BDT per person</p>
                      <p>Menu: {b.packageSnapshot.menuItems.map((m) => m.name).join(", ")}</p>
                      <p>Requirements: {b.instructions || "None"}</p>
                    </details>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {role === "customer" && (
                      <Link href={`/dashboard/customer/bookings/${b._id}`} className="rounded-lg bg-leaf px-4 py-2 text-sm font-semibold text-white hover:bg-leaf-dark">
                        {awaiting ? "View and pay" : "View details"}
                      </Link>
                    )}
                    {role === "customer" && b.bookingStatus === "pending" && (
                      <button
                        type="button"
                        disabled={busy === b._id}
                        onClick={() => update(b._id, "cancel", undefined, "Cancel this booking?")}
                        className="rounded-lg border border-chili px-4 py-2 text-sm font-semibold text-chili hover:bg-chili/10 disabled:opacity-50"
                      >
                        Cancel booking
                      </button>
                    )}
                    {role === "manager" &&
                      nextStep[b.bookingStatus]?.map(([status, label]) => (
                        <button
                          key={status}
                          type="button"
                          disabled={busy === b._id}
                          onClick={() => update(b._id, "status", { status }, `${label}?`)}
                          className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50 ${
                            status === "rejected"
                              ? "border border-chili text-chili hover:bg-chili/10"
                              : "bg-leaf text-white hover:bg-leaf-dark"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}