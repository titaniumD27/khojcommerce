import { prisma } from "@/lib/db/prisma";
import { formatBDT } from "@/lib/utils/format";
import { startOfDhakaDay, endOfDhakaDay, startOfDhakaMonth, endOfDhakaMonth } from "@/lib/finance/report";
import { PageHeader, EmptyState, inputCls, labelCls, thCls, tdCls } from "@/components/admin/ui";
import { saveExpense, deleteExpense, saveExpenseCategory, deleteExpenseCategory } from "@/lib/admin/actions";
import ConfirmForm from "@/components/admin/ConfirmForm";

export const dynamic = "force-dynamic";

export default async function AdminExpensesPage({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string }> }) {
  const { range = "month", from, to } = await searchParams;
  const now = new Date();

  let fromDate: Date; let toDate: Date;
  if (range === "today") { fromDate = startOfDhakaDay(now); toDate = endOfDhakaDay(now); }
  else if (range === "custom" && from && to) { fromDate = new Date(`${from}T00:00:00+06:00`); toDate = new Date(`${to}T23:59:59.999+06:00`); }
  else { fromDate = startOfDhakaMonth(now); toDate = endOfDhakaMonth(now); }

  const [expenses, categories, grouped] = await Promise.all([
    prisma.expense.findMany({ where: { date: { gte: fromDate, lte: toDate } }, include: { category: true }, orderBy: { date: "desc" }, take: 200 }),
    prisma.expenseCategory.findMany({ orderBy: [{ kind: "asc" }, { name: "asc" }], include: { _count: { select: { expenses: true } } } }),
    prisma.expense.groupBy({ by: ["categoryId"], where: { date: { gte: fromDate, lte: toDate } }, _sum: { amountBDT: true } }),
  ]);

  const total = expenses.reduce((s, e) => s + Number(e.amountBDT), 0);
  const operating = expenses.filter((e) => e.category.kind === "OPERATING").reduce((s, e) => s + Number(e.amountBDT), 0);
  const inventory = expenses.filter((e) => e.category.kind === "INVENTORY").reduce((s, e) => s + Number(e.amountBDT), 0);
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const todayDhaka = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

  const btn = "rounded-full border px-3 py-1.5 text-xs font-bold";

  return (
    <div>
      <PageHeader title="Expenses" subtitle="Operating expenses (rent, ads, salary…) are kept separate from inventory costs (product purchasing, manufacturing) so profit is never double-counted." />

      <form method="get" className="mb-5 flex flex-wrap items-end gap-2">
        <div>
          <label className={labelCls} htmlFor="range">Range</label>
          <select id="range" name="range" defaultValue={range} className={inputCls}>
            <option value="today">Today</option>
            <option value="month">This month</option>
            <option value="custom">Custom range</option>
          </select>
        </div>
        <div><label className={labelCls} htmlFor="from">From</label><input id="from" type="date" name="from" defaultValue={from ?? ""} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="to">To</label><input id="to" type="date" name="to" defaultValue={to ?? ""} className={inputCls} /></div>
        <button className="rounded-full bg-[#4B0A14] px-5 py-2.5 text-sm font-bold text-white">Apply</button>
      </form>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Total in range</p><p className="mt-2 text-2xl font-bold text-[#4B0A14]">{formatBDT(total)}</p></div>
        <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Operating</p><p className="mt-2 text-2xl font-bold text-[#4B0A14]">{formatBDT(operating)}</p><p className="text-xs text-neutral-500">Deducted after gross profit</p></div>
        <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Inventory purchasing</p><p className="mt-2 text-2xl font-bold text-[#4B0A14]">{formatBDT(inventory)}</p><p className="text-xs text-neutral-500">Tracked via product cost / COGS — not deducted twice</p></div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {expenses.length === 0 ? (
            <EmptyState title="No expenses in this range" message="Add your first expense with the form — date, amount, category and a short note." />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#e6e0d5] bg-white">
              <table className="w-full min-w-[680px]">
                <thead className="bg-[#faf7f0]"><tr><th className={thCls}>Date</th><th className={thCls}>Category</th><th className={thCls}>Note</th><th className={thCls}>Amount</th><th className={thCls}>Action</th></tr></thead>
                <tbody>
                  {expenses.map((e) => (
                    <tr key={e.id} className="border-t border-[#f0eadc]">
                      <td className={tdCls}>{e.date.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })}</td>
                      <td className={tdCls}>{e.category.name} <span className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${e.category.kind === "INVENTORY" ? "bg-teal-100 text-teal-800" : "bg-[#f3eee3] text-neutral-600"}`}>{e.category.kind === "INVENTORY" ? "INVENTORY" : "OPERATING"}</span></td>
                      <td className={tdCls}>{e.note || "—"}</td>
                      <td className={tdCls}>{formatBDT(Number(e.amountBDT))}</td>
                      <td className={tdCls}>
                        <div className="flex flex-wrap items-center gap-2">
                          <details className="relative">
                            <summary className={`${btn} cursor-pointer border-[#800020] text-[#800020] list-none`}>Edit</summary>
                            <form action={saveExpense} className="absolute right-0 z-20 mt-2 w-72 space-y-2 rounded-2xl border border-[#e6e0d5] bg-white p-4 shadow-xl">
                              <input type="hidden" name="id" value={e.id} />
                              <input type="date" name="date" required defaultValue={e.date.toISOString().slice(0, 10)} className={inputCls} />
                              <input type="number" name="amountBDT" required min="0.01" step="0.01" defaultValue={Number(e.amountBDT)} className={inputCls} />
                              <select name="categoryId" defaultValue={e.categoryId} className={inputCls}>
                                {categories.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.kind === "INVENTORY" ? "Inventory" : "Operating"})</option>)}
                              </select>
                              <input name="note" defaultValue={e.note} className={inputCls} placeholder="Note" />
                              <button className="w-full rounded-full bg-[#800020] py-2 text-xs font-bold text-white">Save changes</button>
                            </form>
                          </details>
                          <ConfirmForm action={deleteExpense} fields={{ id: e.id }} confirmMessage={`Delete this ${formatBDT(Number(e.amountBDT))} expense?`} submitLabel="Delete" className={`${btn} border-red-200 text-red-600`} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
            <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Category-wise totals (selected range)</h2>
            <ul className="mt-3 space-y-2">
              {grouped.map((g) => (
                <li key={g.categoryId} className="flex justify-between text-sm">
                  <span>{catMap.get(g.categoryId)?.name ?? "Unknown"}</span>
                  <span className="font-semibold">{formatBDT(Number(g._sum.amountBDT ?? 0))}</span>
                </li>
              ))}
              {grouped.length === 0 && <li className="text-sm text-neutral-500">No expenses in range.</li>}
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          <form action={saveExpense} className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
            <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Add expense</h2>
            <div className="mt-4 space-y-3">
              <div><label className={labelCls} htmlFor="date">Date *</label><input id="date" type="date" name="date" required defaultValue={todayDhaka} className={inputCls} /></div>
              <div><label className={labelCls} htmlFor="amountBDT">Amount ৳ *</label><input id="amountBDT" type="number" name="amountBDT" required min="0.01" step="0.01" className={inputCls} /></div>
              <div>
                <label className={labelCls} htmlFor="categoryId">Category *</label>
                <select id="categoryId" name="categoryId" required className={inputCls}>
                  <option value="">Select category…</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.kind === "INVENTORY" ? "Inventory" : "Operating"}</option>)}
                </select>
              </div>
              <div><label className={labelCls} htmlFor="note">Short note</label><input id="note" name="note" className={inputCls} placeholder="e.g. Facebook ads — Eid campaign" /></div>
            </div>
            <button className="mt-4 w-full rounded-full bg-[#800020] py-2.5 text-sm font-bold text-white hover:bg-[#4B0A14]">Add expense</button>
          </form>

          <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
            <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Expense categories</h2>
            <div className="mt-3 space-y-2">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#eee8db] px-3 py-2 text-sm">
                  <span>{c.name} <span className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${c.kind === "INVENTORY" ? "bg-teal-100 text-teal-800" : "bg-[#f3eee3] text-neutral-600"}`}>{c.kind === "INVENTORY" ? "INVENTORY" : "OPERATING"}</span></span>
                  <ConfirmForm action={deleteExpenseCategory} fields={{ id: c.id }} confirmMessage={`Delete category “${c.name}”? It must have no expenses.`} submitLabel="Delete" className={`${btn} border-red-200 text-red-600`} />
                </div>
              ))}
            </div>
            <form action={saveExpenseCategory} className="mt-4 space-y-2 border-t border-[#eee8db] pt-4">
              <input name="name" required placeholder="New category name" className={inputCls} />
              <select name="kind" className={inputCls} aria-label="Category type">
                <option value="OPERATING">Operating expense</option>
                <option value="INVENTORY">Inventory / product cost</option>
              </select>
              <button className="w-full rounded-full border border-[#800020] py-2 text-xs font-bold text-[#800020]">Add category</button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
