import { prisma } from "@/lib/db/prisma";

/** Business reporting uses Asia/Dhaka. DB stores UTC; we bucket by Dhaka date strings. */
export function dhakaDayKey(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export function dhakaMonthKey(d: Date): string {
  return dhakaDayKey(d).slice(0, 7);
}

export function startOfDhakaDay(d: Date): Date {
  // Dhaka = UTC+6 (no DST). Convert local Dhaka midnight to UTC instant.
  const key = dhakaDayKey(d);
  return new Date(`${key}T00:00:00+06:00`);
}

export function endOfDhakaDay(d: Date): Date {
  const key = dhakaDayKey(d);
  return new Date(`${key}T23:59:59.999+06:00`);
}

export function startOfDhakaMonth(d: Date): Date {
  const month = dhakaMonthKey(d);
  return new Date(`${month}-01T00:00:00+06:00`);
}

export function endOfDhakaMonth(d: Date): Date {
  const month = dhakaMonthKey(d);
  const [y, m] = month.split("-").map(Number);
  const next = new Date(Date.UTC(y, m, 1));
  return new Date(next.getTime() - 1);
}

const SALES_STATUSES = ["PROCESSING", "SHIPPED", "DELIVERED", "RETURNED", "EXCHANGED"] as const;

export interface FinanceSummary {
  orderValue: number;
  netSales: number;
  collectedCOD: number;
  outstandingCOD: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  inventoryExpenses: number;
  netOperatingProfit: number;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  pendingOrders: number;
  returnCount: number;
  exchangeCount: number;
}

export async function getFinanceSummary(from: Date, to: Date): Promise<FinanceSummary> {
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from, lte: to } },
    include: { items: true },
  });
  const expenses = await prisma.expense.findMany({
    where: { date: { gte: from, lte: to } },
    include: { category: true },
  });

  const eligible = orders.filter((o) => (SALES_STATUSES as readonly string[]).includes(o.status));
  const orderValue = eligible.reduce((s, o) => s + Number(o.subtotalBDT) + Number(o.deliveryBDT), 0);
  // Returned orders: revenue reversed (full order value excluded from net sales via status handling below)
  const returnedValue = orders.filter((o) => o.status === "RETURNED").reduce((s, o) => s + Number(o.subtotalBDT) + Number(o.deliveryBDT) - Number(o.discountBDT), 0);
  const netSales = eligible.filter((o) => o.status !== "RETURNED").reduce((s, o) => s + Number(o.subtotalBDT) - Number(o.discountBDT) + Number(o.deliveryBDT), 0);

  const collectedCOD = orders.filter((o) => o.paymentStatus === "COLLECTED").reduce((s, o) => s + Number(o.totalBDT), 0);
  const outstandingCOD = orders
    .filter((o) => o.status !== "CANCELLED" && o.paymentStatus === "UNPAID")
    .reduce((s, o) => s + Number(o.totalBDT), 0);

  const cogsOrders = eligible.filter((o) => o.status !== "RETURNED");
  const cogs = cogsOrders.reduce((s, o) => s + o.items.reduce((is, i) => is + Number(i.costBDT) * i.quantity, 0), 0);

  const operatingExpenses = expenses.filter((e) => e.category.kind === "OPERATING").reduce((s, e) => s + Number(e.amountBDT), 0);
  const inventoryExpenses = expenses.filter((e) => e.category.kind === "INVENTORY").reduce((s, e) => s + Number(e.amountBDT), 0);

  const grossProfit = netSales - cogs;

  return {
    orderValue,
    netSales,
    collectedCOD,
    outstandingCOD,
    cogs,
    grossProfit,
    operatingExpenses,
    inventoryExpenses,
    netOperatingProfit: grossProfit - operatingExpenses,
    totalOrders: orders.length,
    completedOrders: orders.filter((o) => o.status === "DELIVERED").length,
    cancelledOrders: orders.filter((o) => o.status === "CANCELLED").length,
    pendingOrders: orders.filter((o) => o.status === "PENDING").length,
    returnCount: orders.filter((o) => ["RETURN_REQUESTED", "RETURNED"].includes(o.status)).length,
    exchangeCount: orders.filter((o) => o.status === "EXCHANGED").length,
  };
  void returnedValue;
}

export async function getDailySalesSeries(days = 14) {
  const now = new Date();
  const from = new Date(startOfDhakaDay(now).getTime() - (days - 1) * 86400000);
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from }, status: { in: [...SALES_STATUSES] } },
    select: { createdAt: true, totalBDT: true },
  });
  const map = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = new Date(from.getTime() + i * 86400000);
    map.set(dhakaDayKey(d), 0);
  }
  for (const o of orders) {
    const k = dhakaDayKey(o.createdAt);
    map.set(k, (map.get(k) ?? 0) + Number(o.totalBDT));
  }
  return [...map.entries()].map(([date, sales]) => ({ date, sales }));
}
