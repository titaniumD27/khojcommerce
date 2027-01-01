import { prisma } from "@/lib/db/prisma";

// Simple in-memory rate limiter (single-instance). For multi-instance production,
// move to Redis/Upstash — interface stays the same.
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

export async function audit(adminId: string | null, action: string, entity = "", entityId: string | null = null, detail?: string) {
  try {
    await prisma.adminLog.create({ data: { adminId, action, entity, entityId, detail } });
  } catch { /* never block the main action */ }
}
