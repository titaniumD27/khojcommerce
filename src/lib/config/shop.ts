export const shopConfig = {
  name: "KHOJ",
  legalName: "KHOJ Clothing",
  tagline: "Crafted for those who wear identity",
  currency: "BDT",
  currencySymbol: "৳",
  locale: "en-BD",
  country: "BD",
  phoneDisplay: "+880 1712-561762",
  whatsapp: "https://wa.me/8801712561762",
  facebook: "https://www.facebook.com/profile.php?id=61587580221525",
  instagram: "https://www.instagram.com/khoj__clothing/",
  delivery: {
    "inside-dhaka": { label: "Inside Dhaka", chargeBDT: 60, days: "1–2 days" },
    "outside-dhaka": { label: "Outside Dhaka", chargeBDT: 120, days: "2–4 days" },
  } as const,
  freeDeliveryThresholdBDT: 3000,
  returnWindowDays: 7,
} as const;

export type DeliveryZoneKey = keyof typeof shopConfig.delivery;
