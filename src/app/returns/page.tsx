import { shopConfig } from "@/lib/config/shop";

export const metadata = { title: "Return policy", description: "KHOJ Clothing return and exchange policy." };

export default function ReturnsPage() {
  return (
    <div className="content-container max-w-3xl pb-24 pt-28 md:pt-36">
      <h1 className="font-serif text-4xl font-bold tracking-tight">Return policy</h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-neutral-700">
        <p>You can return or exchange items within <strong>{shopConfig.returnWindowDays} days</strong> of delivery, provided they are unworn, unwashed and have tags attached.</p>
        <p>To start a return, message us on WhatsApp at {shopConfig.phoneDisplay} or via our Facebook page with your order number. We&apos;ll arrange the exchange.</p>
        <p>Return shipping within Bangladesh is paid by the customer unless the item arrived faulty or incorrect — in that case, we cover it.</p>
        <p>Refunds (where applicable) are issued via bKash/Nagad or bank transfer within 3–5 working days of receiving the item.</p>
      </div>
    </div>
  );
}
