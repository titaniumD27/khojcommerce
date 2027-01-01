export const metadata = { title: "Privacy policy", description: "How KHOJ Clothing handles your personal data." };

export default function PrivacyPage() {
  return (
    <div className="content-container max-w-3xl pb-24 pt-28 md:pt-36">
      <h1 className="font-serif text-4xl font-bold tracking-tight">Privacy policy</h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-neutral-700">
        <p>KHOJ Clothing collects only the details needed to process your order: your name, mobile number and delivery address.</p>
        <p>We use this information to confirm and deliver your order, and to contact you about it. We never sell your personal data.</p>
        <p>Payment for Cash on Delivery orders is collected in cash by our delivery partner — we do not store card details.</p>
        <p>To request a copy or deletion of your data, contact us on WhatsApp at +880 1712-561762.</p>
      </div>
    </div>
  );
}
