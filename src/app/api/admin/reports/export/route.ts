import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { getCurrentAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { startOfDhakaDay, endOfDhakaDay, startOfDhakaMonth, endOfDhakaMonth, getFinanceSummary } from "@/lib/finance/report";

export const dynamic = "force-dynamic";

function resolveRange(searchParams: URLSearchParams) {
  const range = searchParams.get("range") ?? "month";
  const now = new Date();
  if (range === "today") return { from: startOfDhakaDay(now), to: endOfDhakaDay(now), label: "today" };
  if (range === "custom") {
    const from = searchParams.get("from"); const to = searchParams.get("to");
    if (from && to) return { from: new Date(`${from}T00:00:00+06:00`), to: new Date(`${to}T23:59:59.999+06:00`), label: `${from}_to_${to}` };
  }
  return { from: startOfDhakaMonth(now), to: endOfDhakaMonth(now), label: "month" };
}

function csvEscape(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const format = url.searchParams.get("format") ?? "csv";
  const { from, to, label } = resolveRange(url.searchParams);

  const [orders, expenses, summary] = await Promise.all([
    prisma.order.findMany({ where: { createdAt: { gte: from, lte: to } }, include: { items: true }, orderBy: { createdAt: "asc" } }),
    prisma.expense.findMany({ where: { date: { gte: from, lte: to } }, include: { category: true }, orderBy: { date: "asc" } }),
    getFinanceSummary(from, to),
  ]);

  const filename = `khoj-report-${label}`;

  if (format === "xlsx") {
    const wb = new ExcelJS.Workbook();
    wb.creator = "KHOJ Clothing";

    const wsSummary = wb.addWorksheet("Profit & Loss");
    wsSummary.addRows([
      ["KHOJ Clothing — Profit & Loss", `Range: ${from.toISOString().slice(0, 10)} to ${to.toISOString().slice(0, 10)} (Asia/Dhaka)`],
      [],
      ["Metric", "Amount (BDT)"],
      ["Order value (eligible)", summary.orderValue],
      ["Net sales", summary.netSales],
      ["Collected COD", summary.collectedCOD],
      ["Outstanding COD", summary.outstandingCOD],
      ["Cost of goods sold (COGS)", summary.cogs],
      ["Gross profit", summary.grossProfit],
      ["Operating expenses", summary.operatingExpenses],
      ["Inventory expenses (info only, in COGS)", summary.inventoryExpenses],
      ["Net operating profit", summary.netOperatingProfit],
      [],
      ["Total orders", summary.totalOrders],
      ["Completed (delivered)", summary.completedOrders],
      ["Cancelled", summary.cancelledOrders],
      ["Pending", summary.pendingOrders],
      ["Returns", summary.returnCount],
      ["Exchanges", summary.exchangeCount],
    ]);
    wsSummary.columns.forEach((c) => { c.width = 42; });

    const wsOrders = wb.addWorksheet("Orders");
    wsOrders.addRow(["Order number", "Date (Dhaka)", "Customer", "Phone", "Zone", "Status", "Payment", "Subtotal", "Discount", "Delivery", "Total", "Items"]);
    for (const o of orders) {
      wsOrders.addRow([o.orderNumber, o.createdAt.toISOString(), o.custName, o.custPhone, o.deliveryZone, o.status, o.paymentStatus, Number(o.subtotalBDT), Number(o.discountBDT), Number(o.deliveryBDT), Number(o.totalBDT), o.items.map((i) => `${i.productTitle} (${i.color}/${i.size}) x${i.quantity}`).join("; ")]);
    }
    const wsExpenses = wb.addWorksheet("Expenses");
    wsExpenses.addRow(["Date", "Category", "Kind", "Note", "Amount (BDT)"]);
    for (const e of expenses) wsExpenses.addRow([e.date.toISOString().slice(0, 10), e.category.name, e.category.kind, e.note, Number(e.amountBDT)]);

    const buffer = await wb.xlsx.writeBuffer();
    return new NextResponse(Buffer.from(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}.xlsx"`,
      },
    });
  }

  const lines: string[] = [];
  lines.push("KHOJ Clothing Report");
  lines.push(`Range,${from.toISOString().slice(0, 10)} to ${to.toISOString().slice(0, 10)} (Asia/Dhaka)`);
  lines.push("");
  lines.push("Profit & Loss");
  lines.push(["Metric", "Amount (BDT)"].join(","));
  for (const [k, v] of [
    ["Order value (eligible)", summary.orderValue],
    ["Net sales", summary.netSales],
    ["Collected COD", summary.collectedCOD],
    ["Outstanding COD", summary.outstandingCOD],
    ["Cost of goods sold (COGS)", summary.cogs],
    ["Gross profit", summary.grossProfit],
    ["Operating expenses", summary.operatingExpenses],
    ["Inventory expenses (info only)", summary.inventoryExpenses],
    ["Net operating profit", summary.netOperatingProfit],
  ] as const) lines.push([csvEscape(k), v].join(","));
  lines.push("");
  lines.push("Orders");
  lines.push(["Order number", "Date (UTC)", "Customer", "Phone", "Zone", "Status", "Payment", "Subtotal", "Discount", "Delivery", "Total", "Items"].join(","));
  for (const o of orders) {
    lines.push([o.orderNumber, o.createdAt.toISOString(), csvEscape(o.custName), o.custPhone, o.deliveryZone, o.status, o.paymentStatus, Number(o.subtotalBDT), Number(o.discountBDT), Number(o.deliveryBDT), Number(o.totalBDT), csvEscape(o.items.map((i) => `${i.productTitle} (${i.color}/${i.size}) x${i.quantity}`).join("; "))].join(","));
  }
  lines.push("");
  lines.push("Expenses");
  lines.push(["Date", "Category", "Kind", "Note", "Amount (BDT)"].join(","));
  for (const e of expenses) lines.push([e.date.toISOString().slice(0, 10), csvEscape(e.category.name), e.category.kind, csvEscape(e.note), Number(e.amountBDT)].join(","));

  return new NextResponse(`\uFEFF${lines.join("\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}.csv"`,
    },
  });
}
