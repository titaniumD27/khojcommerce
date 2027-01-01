import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth/session";
import { audit, getCurrentAdminSafe } from "@/lib/auth/session-helpers";

export async function POST() {
  const admin = await getCurrentAdminSafe();
  if (admin) await audit(admin.id, "LOGOUT", "admin", admin.id);
  await destroySession();
  return NextResponse.json({ ok: true });
}
