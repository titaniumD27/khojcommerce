import { formatBDT } from "@/lib/utils/format";

export const inputCls = "w-full rounded-xl border border-[#d8d1c4] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#7f1d2d] focus:ring-2 focus:ring-[#ead9dc]";
export const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#4B0A14]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-neutral-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-[#4B0A14]">{value}</p>
      {sub && <p className="mt-1 text-xs text-neutral-500">{sub}</p>}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800",
    PROCESSING: "bg-blue-100 text-blue-800",
    SHIPPED: "bg-purple-100 text-purple-800",
    DELIVERED: "bg-emerald-100 text-emerald-800",
    CANCELLED: "bg-red-100 text-red-700",
    RETURN_REQUESTED: "bg-orange-100 text-orange-800",
    RETURNED: "bg-orange-100 text-orange-800",
    EXCHANGE_REQUESTED: "bg-teal-100 text-teal-800",
    EXCHANGED: "bg-teal-100 text-teal-800",
    UNPAID: "bg-amber-100 text-amber-800",
    COLLECTED: "bg-emerald-100 text-emerald-800",
    PARTIALLY_REFUNDED: "bg-orange-100 text-orange-800",
    REFUNDED: "bg-neutral-200 text-neutral-700",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${styles[status] ?? "bg-neutral-100 text-neutral-700"}`}>{status.replace(/_/g, " ")}</span>;
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#d8d1c4] bg-white px-6 py-14 text-center">
      <p className="font-serif text-xl font-bold text-[#4B0A14]">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-600">{message}</p>
    </div>
  );
}

export function Money({ value }: { value: number }) {
  return <>{formatBDT(value)}</>;
}

export function TableWrap({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto rounded-2xl border border-[#e6e0d5] bg-white">{children}</div>;
}

export const thCls = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500";
export const tdCls = "px-4 py-3 text-sm align-middle";
