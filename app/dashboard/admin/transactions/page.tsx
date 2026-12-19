"use client";

import { Fragment, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type Transaction = {
  _id: string; transactionId: string; bookingId: string; customerName: string; managerName?: string;
  amount: number; method: string; status: string; createdAt: string; paidAt?: string;
};

const heads = ["Transaction ID", "Customer", "Manager", "Amount", "Method", "Status", "Details"];

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("");
  const [data, setData] = useState<Transaction[] | null>(null);
  const [revenue, setRevenue] = useState(0);
  const [open, setOpen] = useState("");

  useEffect(() => {
    api(`/api/admin/transactions?status=${status}`)
      .then((r) => {
        setData(r.data);
        setRevenue(r.totalRevenue);
      })
      .catch((e) => toast.error(e.message));
  }, [status]);

  return (
    <section className="p-6">
      <h1 className="text-3xl font-bold text-leaf">Transactions</h1>
      <p className="mb-4">Total platform revenue: <b>{revenue} BDT</b></p>

      <select aria-label="Status" className="mb-5 rounded-lg border border-leaf/30 bg-white px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        {["paid", "pending", "failed", "refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      {!data ? <p>Loading...</p> : data.length === 0 ? <p>No transactions found.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max bg-white text-left">
            <thead><tr>{heads.map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
            <tbody>
              {data.map((t) => (
                <Fragment key={t._id}>
                  <tr className="border-t border-leaf/10">
                    <td className="p-3">{t.transactionId}</td>
                    <td className="p-3">{t.customerName}</td>
                    <td className="p-3">{t.managerName}</td>
                    <td className="p-3">{t.amount} BDT</td>
                    <td className="p-3">{t.method}</td>
                    <td className="p-3">{t.status}</td>
                    <td className="p-3">
                      <button type="button" className="text-leaf" onClick={() => setOpen(open === t._id ? "" : t._id)}>{open === t._id ? "Hide" : "View"}</button>
                    </td>
                  </tr>
                  {open === t._id && (
                    <tr className="bg-leaf/5">
                      <td colSpan={heads.length} className="p-3 text-sm">
                        <p>Booking ID: {t.bookingId}</p>
                        <p>Created: {new Date(t.createdAt).toLocaleString()}</p>
                        <p>Paid: {t.paidAt ? new Date(t.paidAt).toLocaleString() : "Not paid yet"}</p>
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