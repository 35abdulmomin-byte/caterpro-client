"use client";

import { Fragment, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiCash, HiSwitchHorizontal } from "react-icons/hi";
import { Card, EmptyState, PageHeader, StatusBadge, TableWrap, btnOutline, cell, field, rowClass } from "@/components/ui";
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
    <section className="p-4 sm:p-6">
      <PageHeader title="Transactions" subtitle="Monitor every payment made on the platform." />

      <Card className="mb-6 flex max-w-sm items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-marigold text-3xl text-leaf-dark"><HiCash /></span>
        <div>
          <p className="text-sm text-ink/70">Total platform revenue</p>
          <p className="text-2xl font-bold text-leaf">{revenue} BDT</p>
        </div>
      </Card>

      <select aria-label="Status" className={`${field} mb-5 max-w-xs`} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        {["paid", "pending", "failed", "refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      {!data ? (
        <div className="h-48 animate-pulse rounded-2xl bg-leaf/10" role="status" aria-label="Loading" />
      ) : data.length === 0 ? (
        <EmptyState Icon={HiSwitchHorizontal} title="No transactions found" text="Payments will appear here." />
      ) : (
        <TableWrap heads={heads}>
          {data.map((t) => (
            <Fragment key={t._id}>
              <tr className={rowClass}>
                <td className={`${cell} font-mono text-sm`}>{t.transactionId}</td>
                <td className={cell}>{t.customerName}</td>
                <td className={cell}>{t.managerName}</td>
                <td className={`${cell} font-semibold`}>{t.amount} BDT</td>
                <td className={cell}>{t.method}</td>
                <td className={cell}><StatusBadge status={t.status} /></td>
                <td className={cell}>
                  <button type="button" className={`${btnOutline} !px-4 !py-1.5 text-sm`} onClick={() => setOpen(open === t._id ? "" : t._id)}>
                    {open === t._id ? "Hide" : "View"}
                  </button>
                </td>
              </tr>
              {open === t._id && (
                <tr className="bg-leaf/5">
                  <td colSpan={heads.length} className="px-4 py-3 text-sm">
                    <p>Booking ID: {t.bookingId}</p>
                    <p>Created: {new Date(t.createdAt).toLocaleString()}</p>
                    <p>Paid: {t.paidAt ? new Date(t.paidAt).toLocaleString() : "Not paid yet"}</p>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </TableWrap>
      )}
    </section>
  );
}