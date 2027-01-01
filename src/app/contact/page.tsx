import { shopConfig } from "@/lib/config/shop";

export const metadata = { title: "Contact us", description: "Contact KHOJ Clothing in Bangladesh." };

export default function ContactPage() {
  return (
    <div className="content-container max-w-3xl pb-24 pt-28 md:pt-36">
      <h1 className="font-serif text-4xl font-bold tracking-tight">Contact us</h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-neutral-700">
        <p>We usually reply within a few hours (10am–10pm, every day).</p>
        <ul className="space-y-3">
          <li><strong>WhatsApp / Call:</strong> <a className="text-[#800020] underline-offset-4 hover:underline" href={shopConfig.whatsapp} target="_blank" rel="noreferrer">{shopConfig.phoneDisplay}</a></li>
          <li><strong>Facebook:</strong> <a className="text-[#800020] underline-offset-4 hover:underline" href={shopConfig.facebook} target="_blank" rel="noreferrer">KHOJ Clothing on Facebook</a></li>
          <li><strong>Instagram:</strong> <a className="text-[#800020] underline-offset-4 hover:underline" href={shopConfig.instagram} target="_blank" rel="noreferrer">@khoj__clothing</a></li>
          <li><strong>Location:</strong> Dhaka, Bangladesh (online store — delivery nationwide)</li>
        </ul>
      </div>
    </div>
  );
}
