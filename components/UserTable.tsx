"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiSearch, HiUsers } from "react-icons/hi";
import { Avatar, EmptyState, PageHeader, StatusBadge, TableWrap, btnDanger, btnOutline, cell, field, rowClass } from "@/components/ui";
import { api } from "@/lib/api";

type User = {
  _id: string; name: string; email: string; image?: string; role: string; status?: string;
  businessName?: string; packageCount?: number; bookingCount?: number;
};

export default function UserTable({ role }: { role: "customer" | "manager" }) {
  const [users, setUsers] = useState<User[] | null>(null);
  const [search, setSearch] = useState("");
  const [reload, setReload] = useState(0);
  const isManager = role === "manager";

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      api(`/api/admin/users?role=${role}&search=${encodeURIComponent(search)}`)
        .then((r) => !ignore && setUsers(r.data))
        .catch((e) => toast.error(e.message));
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [role, search, reload]);

  async function change(id: string, path: string, body: unknown, question: string) {
    if (!window.confirm(question)) return;
    try {
      await api(`/api/admin/users/${id}/${path}`, "PATCH", body);
      toast.success("Updated");
      setReload((n) => n + 1);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  const heads = isManager ? ["Manager", "Email", "Packages", "Bookings", "Status", "Actions"] : ["Customer", "Email", "Actions"];

  return (
    <section className="p-4 sm:p-6">
      <PageHeader
        title={isManager ? "Catering managers" : "Customers"}
        subtitle={isManager ? "Activate or deactivate catering partners." : "Promote customers to manager or admin."}
      />

      <div className="relative mb-5 max-w-sm">
        <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-ink/50" />
        <input
          placeholder="Search by name or email"
          aria-label="Search by name or email"
          className={`${field} pl-11`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {!users ? (
        <div className="h-48 animate-pulse rounded-2xl bg-leaf/10" role="status" aria-label="Loading" />
      ) : users.length === 0 ? (
        <EmptyState Icon={HiUsers} title="No users found" text="Try a different search." />
      ) : (
        <TableWrap heads={heads}>
          {users.map((u) => {
            const inactive = u.status === "inactive";
            return (
              <tr key={u._id} className={rowClass}>
                <td className={cell}>
                  <div className="flex items-center gap-3">
                    <Avatar name={u.businessName || u.name} image={u.image} />
                    <span className="font-semibold">{u.businessName || u.name}</span>
                  </div>
                </td>
                <td className={cell}>{u.email}</td>
                {isManager && <td className={cell}>{u.packageCount}</td>}
                {isManager && <td className={cell}>{u.bookingCount}</td>}
                {isManager && <td className={cell}><StatusBadge status={inactive ? "inactive" : "active"} /></td>}
                <td className={cell}>
                  <div className="flex flex-wrap gap-2">
                    {isManager ? (
                      <button
                        type="button"
                        className={inactive ? `${btnOutline} !px-4 !py-1.5 text-sm` : btnDanger}
                        onClick={() => change(u._id, "status", { status: inactive ? "active" : "inactive" }, `${inactive ? "Activate" : "Deactivate"} ${u.name}?`)}
                      >
                        {inactive ? "Activate" : "Deactivate"}
                      </button>
                    ) : (
                      <>
                        <button type="button" className={`${btnOutline} !px-4 !py-1.5 text-sm`} onClick={() => change(u._id, "role", { role: "manager" }, `Make ${u.name} a catering manager?`)}>
                          Make manager
                        </button>
                        <button type="button" className={btnDanger} onClick={() => change(u._id, "role", { role: "admin" }, `Make ${u.name} an admin?`)}>
                          Make admin
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </TableWrap>
      )}
    </section>
  );
}