"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type Transaction = { _id: string; transactionId: string; customerName: string; amount: number; method: string; status: string };

export default function PaymentHistory() {
  const [data, setData] = useState<Transaction[] | null>(null);

  useEffect(() => {
    api("/api/payments").then((r) => setData(r.data)).catch((e) => toast.error(e.message));
  }, []);

  const received = data?.filter((t) => t.status === "paid").reduce((sum, t) => sum + t.amount, 0) ?? 0;

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold text-leaf">Payment history</h1>
      <p className="mb-5">Total paid: {received} BDT</p>
      {!data ? <p>Loading...</p> : data.length === 0 ? <p>No payments yet.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max bg-white text-left">
            <thead>
              <tr>{["Transaction ID", "Customer", "Amount", "Method", "Status"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {data.map((t) => (
                <tr key={t._id} className="border-t border-leaf/10">
                  <td className="p-3">{t.transactionId}</td>
                  <td className="p-3">{t.customerName}</td>
                  <td className="p-3">{t.amount} BDT</td>
                  <td className="p-3">{t.method}</td>
                  <td className="p-3">{t.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}