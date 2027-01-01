import { getStoreSettings } from "@/lib/db/services";
import { PageHeader, inputCls, labelCls } from "@/components/admin/ui";
import { saveSettings } from "@/lib/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const s = await getStoreSettings();

  return (
    <div>
      <PageHeader title="Store settings" subtitle="Delivery charges and thresholds are read by the storefront and checkout from the database — change them here, no code edit needed." />

      <form action={saveSettings} className="max-w-3xl space-y-6">
        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Store information</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls} htmlFor="storeName">Store name</label><input id="storeName" name="storeName" defaultValue={s.storeName} className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="contactPhone">Contact phone</label><input id="contactPhone" name="contactPhone" defaultValue={s.contactPhone} className={inputCls} /></div>
            <div className="sm:col-span-2"><label className={labelCls} htmlFor="contactEmail">Contact email (public)</label><input id="contactEmail" name="contactEmail" type="email" defaultValue={s.contactEmail} className={inputCls} /></div>
            <div className="sm:col-span-2"><label className={labelCls} htmlFor="adminEmail">Admin notification email (new orders)</label><input id="adminEmail" name="adminEmail" type="email" defaultValue={s.adminEmail} className={inputCls} placeholder="owner@example.com — leave blank to use ADMIN_NOTIFY_EMAIL env" /></div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Delivery charges (BDT)</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div><label className={labelCls} htmlFor="insideDhakaChargeBDT">Inside Dhaka</label><input id="insideDhakaChargeBDT" name="insideDhakaChargeBDT" type="number" min="0" step="1" required defaultValue={s.insideDhakaChargeBDT} className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="outsideDhakaChargeBDT">Outside Dhaka</label><input id="outsideDhakaChargeBDT" name="outsideDhakaChargeBDT" type="number" min="0" step="1" required defaultValue={s.outsideDhakaChargeBDT} className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="freeDeliveryThresholdBDT">Free delivery over ৳</label><input id="freeDeliveryThresholdBDT" name="freeDeliveryThresholdBDT" type="number" min="0" step="1" required defaultValue={s.freeDeliveryThresholdBDT} className={inputCls} /></div>
          </div>
          <p className="mt-2 text-xs text-neutral-500">Set free-delivery threshold to 0 to disable free delivery. The server always recalculates charges at checkout.</p>
        </section>

        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Inventory alerts</h2>
          <div className="mt-4 max-w-xs">
            <label className={labelCls} htmlFor="lowStockThreshold">Low-stock threshold (units)</label>
            <input id="lowStockThreshold" name="lowStockThreshold" type="number" min="0" step="1" required defaultValue={s.lowStockThreshold} className={inputCls} />
            <p className="mt-1 text-xs text-neutral-500">Variants at or below this quantity are flagged on the dashboard and inventory page.</p>
          </div>
        </section>

        <button className="rounded-full bg-[#800020] px-8 py-3 text-sm font-bold text-white hover:bg-[#4B0A14]">Save settings</button>
      </form>
    </div>
  );
}
