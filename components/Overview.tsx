"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiBadgeCheck, HiCash, HiCheckCircle, HiClipboardList, HiClock, HiCollection, HiUsers } from "react-icons/hi";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, PageHeader } from "@/components/ui";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type Stats = {
  cards: { label: string; value: string | number }[];
  statusDistribution: { name: string; count: number }[];
  monthlyRevenue: { month: string; amount: number }[];
  popular: { _id: string; name: string; bookings: number }[];
};

const colors = ["#14412f", "#f2a71b", "#b23a2b", "#3f7d5f", "#8b6f1f", "#6b7280", "#0c2a1e"];

function iconFor(label: string) {
  const l = label.toLowerCase();
  if (l.includes("revenue") || l.includes("paid")) return HiCash;
  if (l.includes("awaiting") || l.includes("pending")) return HiClock;
  if (l.includes("completed")) return HiBadgeCheck;
  if (l.includes("confirmed")) return HiCheckCircle;
  if (l.includes("package")) return HiCollection;
  if (l.includes("customer") || l.includes("manager")) return HiUsers;
  return HiClipboardList;
}

export default function Overview() {
  const { data: session } = authClient.useSession();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api("/api/stats").then(setStats).catch((e) => toast.error(e.message));
  }, []);

  const name = session?.user.name.split(" ")[0] || "";

  return (
    <section className="p-4 sm:p-6">
      <PageHeader title={`Welcome back${name ? `, ${name}` : ""}`} subtitle="Here is what is happening on your account." />

      {!stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading">
          {[1, 2, 3, 4, 5, 6].map((n) => <div key={n} className="h-28 animate-pulse rounded-2xl bg-leaf/10" />)}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.cards.map((c) => {
              const Icon = iconFor(c.label);
              return (
                <Card key={c.label} className="flex items-center gap-4 transition hover:-translate-y-0.5 hover:shadow-md">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-marigold text-3xl text-leaf-dark">
                    <Icon />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink/70">{c.label}</p>
                    <p className="truncate text-2xl font-bold text-leaf">{c.value}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <h2 className="mb-4 text-lg font-bold text-leaf">Monthly revenue (BDT)</h2>
              {stats.monthlyRevenue.length === 0 ? (
                <p className="py-16 text-center text-ink/70">No payments yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={stats.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#14412f22" />
                    <XAxis dataKey="month" tickLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: "#14412f10" }} />
                    <Bar dataKey="amount" name="Revenue" fill="#14412f" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>

            <Card className="lg:col-span-2">
              <h2 className="mb-4 text-lg font-bold text-leaf">Booking status</h2>
              {stats.statusDistribution.length === 0 ? (
                <p className="py-16 text-center text-ink/70">No bookings yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={stats.statusDistribution} dataKey="count" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                      {stats.statusDistribution.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card>
          </div>

          <Card className="mt-6">
            <h2 className="mb-4 text-lg font-bold text-leaf">Most popular packages</h2>
            {stats.popular.length === 0 ? (
              <p className="text-ink/70">No bookings yet.</p>
            ) : (
              <ol className="space-y-3">
                {stats.popular.map((p, i) => (
                  <li key={p._id} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf font-bold text-white">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
                    <span className="rounded-full bg-marigold/30 px-3 py-1 text-sm font-semibold text-leaf-dark">{p.bookings} bookings</span>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </>
      )}
    </section>
  );
}