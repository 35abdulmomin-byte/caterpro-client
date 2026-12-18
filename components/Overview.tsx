"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";

type Stats = {
  cards: { label: string; value: string | number }[];
  statusDistribution: { name: string; count: number }[];
  monthlyRevenue: { month: string; amount: number }[];
  popular: { _id: string; name: string; bookings: number }[];
};

export default function Overview() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api("/api/stats").then(setStats).catch((e) => toast.error(e.message));
  }, []);

  if (!stats) return <p className="p-10 text-center">Loading...</p>;

  return (
    <section className="p-6">
      <h1 className="mb-6 text-3xl font-bold text-leaf">Dashboard overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-leaf/10 bg-white p-5">
            <p className="text-ink/70">{c.label}</p>
            <p className="mt-1 text-3xl font-bold text-leaf">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-leaf/10 bg-white p-5">
          <h2 className="mb-3 text-lg font-bold text-leaf">Monthly revenue (BDT)</h2>
          {stats.monthlyRevenue.length === 0 ? <p>No payments yet.</p> : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.monthlyRevenue}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" fill="#14412f" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl border border-leaf/10 bg-white p-5">
          <h2 className="mb-3 text-lg font-bold text-leaf">Booking status</h2>
          {stats.statusDistribution.length === 0 ? <p>No bookings yet.</p> : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.statusDistribution}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#f2a71b" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-leaf/10 bg-white p-5">
        <h2 className="mb-3 text-lg font-bold text-leaf">Most popular packages</h2>
        {stats.popular.length === 0 ? <p>No bookings yet.</p> : (
          <ol className="list-decimal space-y-1 pl-5">
            {stats.popular.map((p) => <li key={p._id}>{p.name} ({p.bookings} bookings)</li>)}
          </ol>
        )}
      </div>
    </section>
  );
}