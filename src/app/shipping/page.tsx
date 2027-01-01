import { shopConfig } from "@/lib/config/shop";
import { formatBDT } from "@/lib/utils/format";
import { getStoreSettings } from "@/lib/db/services";

export const metadata = { title: "Shipping information", description: "KHOJ Clothing delivery charges and times across Bangladesh." };
export const dynamic = "force-dynamic";

export default async function ShippingPage() {
  let inside: number = shopConfig.delivery["inside-dhaka"].chargeBDT;
  let outside: number = shopConfig.delivery["outside-dhaka"].chargeBDT;
  let threshold: number = shopConfig.freeDeliveryThresholdBDT;
  try {
    const s = await getStoreSettings();
    inside = s.insideDhakaChargeBDT;
    outside = s.outsideDhakaChargeBDT;
    threshold = s.freeDeliveryThresholdBDT;
  } catch { /* fall back to defaults above */ }

  return (
    <div className="content-container max-w-3xl pb-24 pt-28 md:pt-36">
      <h1 className="font-serif text-4xl font-bold tracking-tight">Shipping information</h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-neutral-700">
        <p>We deliver anywhere in Bangladesh. Delivery charges and estimated times:</p>
        <div className="overflow-hidden rounded-2xl border border-neutral-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7E7CE] text-[#4B0A14]"><tr><th className="px-4 py-3 font-semibold">Zone</th><th className="px-4 py-3 font-semibold">Charge</th><th className="px-4 py-3 font-semibold">Estimated time</th></tr></thead>
            <tbody>
              <tr className="border-t border-neutral-200"><td className="px-4 py-3">Inside Dhaka</td><td className="px-4 py-3">{formatBDT(inside)}</td><td className="px-4 py-3">{shopConfig.delivery["inside-dhaka"].days}</td></tr>
              <tr className="border-t border-neutral-200"><td className="px-4 py-3">Outside Dhaka</td><td className="px-4 py-3">{formatBDT(outside)}</td><td className="px-4 py-3">{shopConfig.delivery["outside-dhaka"].days}</td></tr>
            </tbody>
          </table>
        </div>
        {threshold > 0 ? (
          <p>Delivery is <strong>free on orders over {formatBDT(threshold)}</strong>. Final delivery cost is always shown at checkout before you place your order. We confirm every order by phone/WhatsApp before dispatch.</p>
        ) : (
          <p>Final delivery cost is always shown at checkout before you place your order. We confirm every order by phone/WhatsApp before dispatch.</p>
        )}
      </div>
    </div>
  );
}
