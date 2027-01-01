import { getCurrentAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function getCurrentAdminSafe() {
  try { return await getCurrentAdmin(); } catch { return null; }
}

export async function audit(adminId: string | null, action: string, entity = "", entityId: string | null = null, detail?: string) {
  try {
    await prisma.adminLog.create({ data: { adminId, action, entity, entityId, detail } });
  } catch { /* never block */ }
}
