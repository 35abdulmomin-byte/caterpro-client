type IconComponent = React.ComponentType<{ className?: string }>;

export const field =
  "w-full rounded-xl border border-leaf/25 bg-white px-4 py-2.5 outline-none transition focus:border-leaf focus:ring-2 focus:ring-marigold/60";
export const btnPrimary =
  "rounded-lg bg-leaf px-5 py-2 font-semibold text-white transition hover:bg-leaf-dark disabled:opacity-60";
export const btnOutline =
  "rounded-lg border border-leaf px-5 py-2 font-semibold text-leaf transition hover:bg-leaf hover:text-white disabled:opacity-60";
export const btnDanger =
  "rounded-lg border border-chili px-4 py-2 text-sm font-semibold text-chili transition hover:bg-chili/10 disabled:opacity-60";
export const rowClass = "border-t border-leaf/10 transition hover:bg-leaf/[0.03]";
export const cell = "px-4 py-3";

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-bold text-leaf">{title}</h1>
        {subtitle && <p className="mt-1 text-ink/70">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-leaf/10 bg-white p-5 shadow-sm ${className}`}>{children}</div>;
}

const badgeStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  preparation: "bg-indigo-100 text-indigo-800",
  in_progress: "bg-violet-100 text-violet-800",
  completed: "bg-emerald-100 text-emerald-800",
  paid: "bg-emerald-100 text-emerald-800",
  awaiting_payment: "bg-orange-100 text-orange-800",
  rejected: "bg-rose-100 text-rose-800",
  cancelled: "bg-slate-200 text-slate-700",
  failed: "bg-rose-100 text-rose-800",
  refunded: "bg-slate-200 text-slate-700",
  active: "bg-emerald-100 text-emerald-800",
  inactive: "bg-rose-100 text-rose-800",
  visible: "bg-emerald-100 text-emerald-800",
  hidden: "bg-slate-200 text-slate-700",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeStyles[status] || "bg-slate-100 text-slate-700"}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function EmptyState({ Icon, title, text }: { Icon: IconComponent; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-leaf/25 bg-white px-6 py-14 text-center">
      <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-leaf/10 text-3xl text-leaf">
        <Icon />
      </span>
      <h2 className="text-xl font-bold text-leaf">{title}</h2>
      <p className="mt-1 text-ink/70">{text}</p>
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-36 animate-pulse rounded-2xl bg-leaf/10" />
      ))}
    </div>
  );
}

export function TableWrap({ heads, children }: { heads: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-leaf/10 bg-white shadow-sm">
      <table className="w-full min-w-max text-left">
        <thead className="bg-leaf/5 text-sm text-leaf">
          <tr>{heads.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Avatar({ name, image }: { name: string; image?: string }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-leaf font-bold text-white">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  );
}