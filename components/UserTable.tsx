"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type User = {
  _id: string; name: string; email: string; role: string; status?: string;
  phone?: string; businessName?: string; packageCount?: number; bookingCount?: number;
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

  return (
    <section className="p-6">
      <h1 className="mb-4 text-3xl font-bold text-leaf">{isManager ? "Catering managers" : "Customers"}</h1>
      <input
        placeholder="Search by name or email" aria-label="Search by name or email"
        className="mb-5 w-full max-w-sm rounded-lg border border-leaf/30 bg-white px-3 py-2"
        value={search} onChange={(e) => setSearch(e.target.value)}
      />

      {!users ? <p>Loading...</p> : users.length === 0 ? <p>No users found.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max bg-white text-left">
            <thead>
              <tr>
                {["Name", "Email", ...(isManager ? ["Packages", "Bookings", "Status"] : []), "Actions"].map((h) => (
                  <th key={h} className="p-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const inactive = u.status === "inactive";
                return (
                  <tr key={u._id} className="border-t border-leaf/10">
                    <td className="p-3">{u.businessName || u.name}</td>
                    <td className="p-3">{u.email}</td>
                    {isManager && <td className="p-3">{u.packageCount}</td>}
                    {isManager && <td className="p-3">{u.bookingCount}</td>}
                    {isManager && <td className="p-3">{inactive ? "Inactive" : "Active"}</td>}
                    <td className="flex gap-4 p-3">
                      {isManager ? (
                        <button type="button" className={inactive ? "text-leaf" : "text-chili"} onClick={() => change(u._id, "status", { status: inactive ? "active" : "inactive" }, `${inactive ? "Activate" : "Deactivate"} ${u.name}?`)}>
                          {inactive ? "Activate" : "Deactivate"}
                        </button>
                      ) : (
                        <>
                          <button type="button" className="text-leaf" onClick={() => change(u._id, "role", { role: "manager" }, `Make ${u.name} a catering manager?`)}>Make manager</button>
                          <button type="button" className="text-chili" onClick={() => change(u._id, "role", { role: "admin" }, `Make ${u.name} an admin?`)}>Make admin</button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}