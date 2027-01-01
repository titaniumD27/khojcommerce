// /** Bangladesh mobile: 01XXXXXXXXX (11 digits). Normalizes to +8801XXXXXXXXX. */
// export function normalizeBdPhone(raw: string): string {
//   const digits = raw.replace(/\D/g, "");
//   if (digits.startsWith("880")) return `+${digits}`;
//   if (digits.startsWith("0")) return `+88${digits}`;
//   if (digits.length === 10 && digits.startsWith("1")) return `+880${digits}`;
//   return raw.trim();
// }

// export function isValidBdPhone(raw: string): boolean {
//   const digits = raw.replace(/\D/g, "");
//   const local = digits.startsWith("880") ? digits.slice(3) : digits;
//   return /^01[3-9]\d{8}$/.test(local);
// }

// export const BD_DISTRICTS = [
//   "Dhaka", "Gazipur", "Narayanganj", "Narsingdi", "Tangail", "Manikganj",
//   "Munshiganj", "Chattogram", "Cox's Bazar", "Cumilla", "Feni", "Khulna",
//   "Jashore", "Sylhet", "Rajshahi", "Barishal", "Rangpur", "Mymensingh",
//   "Bogura", "Dinajpur", "Pabna", "Kushtia", "Narail", "Bagerhat",
//   "Other",
// ] as const;


// fixing the number issue 

/** Bangladesh mobile: 01XXXXXXXXX (11 digits). */
export function normalizeBdDigits(raw: string): string {
  return raw
    .replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/\D/g, "");
}

export function normalizeBdPhone(raw: string): string {
  const digits = normalizeBdDigits(raw);

  if (digits.startsWith("880") && digits.length === 13) {
    return `+${digits}`;
  }

  if (digits.startsWith("0") && digits.length === 11) {
    return `+88${digits}`;
  }

  if (digits.length === 10 && digits.startsWith("1")) {
    return `+880${digits}`;
  }

  return raw.trim();
}

export function isValidBdPhone(raw: string): boolean {
  const digits = normalizeBdDigits(raw);

  // Local Bangladesh format: 01XXXXXXXXX
  if (/^01[3-9]\d{8}$/.test(digits)) {
    return true;
  }

  // International format: +8801XXXXXXXXX or 8801XXXXXXXXX
  if (/^8801[3-9]\d{8}$/.test(digits)) {
    return true;
  }

  return false;
}

export const BD_DISTRICTS = [
  "Dhaka",
  "Gazipur",
  "Narayanganj",
  "Narsingdi",
  "Tangail",
  "Manikganj",
  "Munshiganj",
  "Chattogram",
  "Cox's Bazar",
  "Cumilla",
  "Feni",
  "Khulna",
  "Jashore",
  "Sylhet",
  "Rajshahi",
  "Barishal",
  "Rangpur",
  "Mymensingh",
  "Bogura",
  "Dinajpur",
  "Pabna",
  "Kushtia",
  "Narail",
  "Bagerhat",
  "Other",
] as const;