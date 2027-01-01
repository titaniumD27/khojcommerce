import { NextResponse } from "next/server";
import { getStoreSettings } from "@/lib/db/services";

export const dynamic = "force-static";
export const revalidate = 60;

export async function GET() {
  const s = await getStoreSettings();
  // Public-safe subset only — never expose admin email here
  return NextResponse.json({
    insideDhakaChargeBDT: s.insideDhakaChargeBDT,
    outsideDhakaChargeBDT: s.outsideDhakaChargeBDT,
    freeDeliveryThresholdBDT: s.freeDeliveryThresholdBDT,
    storeName: s.storeName,
    contactPhone: s.contactPhone,
  });
}
