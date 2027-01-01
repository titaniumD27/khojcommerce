import { Resend } from "resend";

export async function sendOrderNotification(
  to: string,
  data: {
    orderNumber: string;
    customerName: string;
    phone: string;
    totalBDT: number;
    deliveryZone: string;
    items: { title: string; variant: string; quantity: number; lineTotalBDT: number }[];
  },
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[email:skipped] RESEND_API_KEY not set. Order ${data.orderNumber} for ${data.customerName} (${data.phone}) — ৳${data.totalBDT}`);
    return;
  }
  const resend = new Resend(apiKey);
  const from = process.env.EMAIL_FROM ?? "KHOJ Clothing <onboarding@resend.dev>";
  const rows = data.items
    .map((i) => `<tr><td style="padding:6px 0">${i.title} (${i.variant}) × ${i.quantity}</td><td style="padding:6px 0;text-align:right">৳${i.lineTotalBDT.toLocaleString("en-BD")}</td></tr>`)
    .join("");
  await resend.emails.send({
    from,
    to,
    subject: `New KHOJ order ${data.orderNumber} — ৳${data.totalBDT.toLocaleString("en-BD")} COD`,
    html: `
      <div style="font-family:Arial,sans-serif;color:#171915;max-width:560px">
        <h2 style="color:#4B0A14;margin-bottom:4px">New order ${data.orderNumber}</h2>
        <p style="margin:4px 0"><strong>Customer:</strong> ${data.customerName} · ${data.phone}</p>
        <p style="margin:4px 0"><strong>Delivery:</strong> ${data.deliveryZone === "inside-dhaka" ? "Inside Dhaka" : "Outside Dhaka"} · <strong>Payment:</strong> Cash on Delivery</p>
        <table style="width:100%;border-top:1px solid #e5e0d5;margin-top:12px">${rows}</table>
        <p style="border-top:1px solid #e5e0d5;padding-top:10px"><strong>Total payable on delivery: ৳${data.totalBDT.toLocaleString("en-BD")}</strong></p>
        <p style="color:#777;font-size:12px">Open your KHOJ admin dashboard to process this order.</p>
      </div>`,
  });
}
