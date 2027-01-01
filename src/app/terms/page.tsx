export const metadata = { title: "Terms of service", description: "Terms that apply to purchases from KHOJ Clothing." };

export default function TermsPage() {
  return (
    <div className="content-container max-w-3xl pb-24 pt-28 md:pt-36">
      <h1 className="font-serif text-4xl font-bold tracking-tight">Terms of service</h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-neutral-700">
        <p>By placing an order with KHOJ Clothing you agree to these terms. Prices (in BDT), product availability and shipping options are shown on the product pages and at checkout, and may change without notice.</p>
        <p>Orders are confirmed by phone/WhatsApp before dispatch. Payment is Cash on Delivery unless otherwise stated.</p>
        <p>Returns and refunds are handled according to our return policy.</p>
      </div>
    </div>
  );
}
