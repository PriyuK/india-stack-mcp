/**
 * Offline validators for Indian identifiers. No network calls.
 */

const CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const GST_STATE_CODES: Record<string, string> = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh",
  "05": "Uttarakhand", "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh",
  "10": "Bihar", "11": "Sikkim", "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur",
  "15": "Mizoram", "16": "Tripura", "17": "Meghalaya", "18": "Assam", "19": "West Bengal",
  "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh", "24": "Gujarat",
  "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra", "29": "Karnataka",
  "30": "Goa", "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry",
  "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh",
  "97": "Other Territory", "99": "Centre Jurisdiction",
};

export const PAN_HOLDER_TYPES: Record<string, string> = {
  P: "Individual (Person)", C: "Company", H: "Hindu Undivided Family (HUF)", F: "Firm",
  A: "Association of Persons (AOP)", T: "Trust", B: "Body of Individuals (BOI)",
  L: "Local Authority", J: "Artificial Juridical Person", G: "Government",
  E: "Limited Liability Partnership (LLP)",
};

export interface PanResult { valid: boolean; pan: string; holderType?: string; reason?: string }

export function validatePan(input: string): PanResult {
  const pan = input.trim().toUpperCase();
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
    return { valid: false, pan, reason: "PAN must be 5 letters, 4 digits, 1 letter (e.g. ABCPE1234F)." };
  }
  const holderType = PAN_HOLDER_TYPES[pan[3]];
  if (!holderType) {
    return { valid: false, pan, reason: `4th character '${pan[3]}' is not a known PAN holder type.` };
  }
  return { valid: true, pan, holderType };
}

export function gstinCheckDigit(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const v = CHARSET.indexOf(first14[i]);
    if (v < 0) throw new Error(`Invalid character '${first14[i]}'`);
    const product = v * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return CHARSET[(36 - (sum % 36)) % 36];
}

export interface GstinResult {
  valid: boolean; gstin: string; reason?: string;
  state?: string; stateCode?: string; pan?: string; panHolderType?: string; entityNumber?: string;
}

export function validateGstin(input: string): GstinResult {
  const gstin = input.trim().toUpperCase();
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z][A-Z][0-9A-Z]$/.test(gstin)) {
    return { valid: false, gstin, reason: "GSTIN must be 15 characters: 2-digit state code + PAN + entity number + 'Z' + check character." };
  }
  const stateCode = gstin.slice(0, 2);
  const state = GST_STATE_CODES[stateCode];
  if (!state) return { valid: false, gstin, stateCode, reason: `Unknown GST state code '${stateCode}'.` };
  const pan = validatePan(gstin.slice(2, 12));
  if (!pan.valid) return { valid: false, gstin, stateCode, state, reason: `Embedded PAN is invalid: ${pan.reason}` };
  const expected = gstinCheckDigit(gstin.slice(0, 14));
  if (expected !== gstin[14]) {
    return { valid: false, gstin, stateCode, state, pan: pan.pan, reason: `Checksum mismatch: last character should be '${expected}', got '${gstin[14]}'.` };
  }
  return { valid: true, gstin, stateCode, state, pan: pan.pan, panHolderType: pan.holderType, entityNumber: gstin[12] };
}

export const KNOWN_UPI_HANDLES: Record<string, string> = {
  ybl: "PhonePe (Yes Bank)", ibl: "PhonePe (ICICI Bank)", axl: "PhonePe (Axis Bank)",
  okaxis: "Google Pay (Axis Bank)", okhdfcbank: "Google Pay (HDFC Bank)", okicici: "Google Pay (ICICI Bank)",
  oksbi: "Google Pay (SBI)", paytm: "Paytm", ptyes: "Paytm (Yes Bank)", ptaxis: "Paytm (Axis Bank)",
  pthdfc: "Paytm (HDFC Bank)", ptsbi: "Paytm (SBI)", apl: "Amazon Pay", yapl: "Amazon Pay",
  upi: "BHIM", sbi: "SBI", icici: "ICICI Bank", hdfcbank: "HDFC Bank", axisbank: "Axis Bank",
  kotak: "Kotak Mahindra Bank", fam: "FamPay", jupiteraxis: "Jupiter", superyes: "super.money",
};

export interface UpiResult { valid: boolean; upiId: string; handle?: string; provider?: string; reason?: string; note: string }

export function validateUpiId(input: string): UpiResult {
  const upiId = input.trim();
  const note = "Format check only: this does not confirm the UPI ID exists or belongs to anyone.";
  const m = /^([a-zA-Z0-9._-]{2,256})@([a-zA-Z][a-zA-Z0-9]{1,63})$/.exec(upiId);
  if (!m) return { valid: false, upiId, note, reason: "UPI ID must look like name@handle (letters, digits, '.', '_' or '-' before '@')." };
  const handle = m[2].toLowerCase();
  return { valid: true, upiId, handle, provider: KNOWN_UPI_HANDLES[handle] ?? "Unknown / less common handle", note };
}

export function isValidIfscFormat(input: string): boolean {
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(input.trim().toUpperCase());
}

export function isValidPincodeFormat(input: string): boolean {
  return /^[1-9][0-9]{5}$/.test(input.trim());
}
