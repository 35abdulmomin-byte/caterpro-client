"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiCash, HiCreditCard } from "react-icons/hi";
import { Card, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";

type Transaction = { _id: string; transactionId: string; customerName: string; amount: number; method: string; status: string };

export default function PaymentHistory() {
  const [data, setData] = useState<Transaction[] | null>(null);

  useEffect(() => {
    api("/api/payments").then((r) => setData(r.data)).catch((e) => toast.error(e.message));
  }, []);

  const paid = data?.filter((t) => t.status === "paid") ?? [];
  const total = paid.reduce((sum, t) => sum + t.amount, 0);
  const heads = ["Transaction ID", "Customer", "Amount", "Method", "Status"];

  return (
    <section className="p-4 sm:p-6">
      <PageHeader title="Payment history" subtitle="Every payment made through CaterPro." />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-marigold text-3xl text-leaf-dark"><HiCash /></span>
          <div>
            <p className="text-sm text-ink/70">Total paid</p>
            <p className="text-2xl font-bold text-leaf">{total} BDT</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-marigold text-3xl text-leaf-dark"><HiCreditCard /></span>
          <div>
            <p className="text-sm text-ink/70">Successful transactions</p>
            <p className="text-2xl font-bold text-leaf">{paid.length}</p>
          </div>
        </Card>
      </div>

      {!data ? (
        <div className="h-48 animate-pulse rounded-2xl bg-leaf/10" role="status" aria-label="Loading" />
      ) : data.length === 0 ? (
        <EmptyState Icon={HiCreditCard} title="No payments yet" text="Payments appear here after a completed event is paid." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-leaf/10 bg-white shadow-sm">
          <table className="w-full min-w-max text-left">
            <thead className="bg-leaf/5 text-sm text-leaf">
              <tr>{heads.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {data.map((t) => (
                <tr key={t._id} className="border-t border-leaf/10 transition hover:bg-leaf/[0.03]">
                  <td className="px-4 py-3 font-mono text-sm">{t.transactionId}</td>
                  <td className="px-4 py-3">{t.customerName}</td>
                  <td className="px-4 py-3 font-semibold">{t.amount} BDT</td>
                  <td className="px-4 py-3">{t.method}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}