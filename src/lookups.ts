/**
 * Online lookups backed by free public APIs.
 * IFSC: Razorpay's open IFSC API (https://github.com/razorpay/ifsc)
 * Pincode: India Post data via https://api.postalpincode.in
 */
import { isValidIfscFormat, isValidPincodeFormat } from "./validators.js";

const TIMEOUT_MS = 8000;
const USER_AGENT = "india-stack-mcp (+https://github.com/india-stack-mcp)";

async function getJson(url: string): Promise<{ status: number; body: unknown }> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  const text = await res.text();
  let body: unknown = text;
  try { body = JSON.parse(text); } catch { /* keep raw text */ }
  return { status: res.status, body };
}

export interface IfscInfo {
  ifsc: string; bank: string; branch: string; address: string; city: string; district: string;
  state: string; micr: string | null; contact: string | null;
  upi: boolean; neft: boolean; rtgs: boolean; imps: boolean; swift: string | null;
}

export async function lookupIfsc(input: string): Promise<IfscInfo> {
  const ifsc = input.trim().toUpperCase();
  if (!isValidIfscFormat(ifsc)) {
    throw new Error(`'${input}' is not a valid IFSC format (4 letters, a zero, then 6 letters/digits, e.g. HDFC0000001).`);
  }
  const { status, body } = await getJson(`https://ifsc.razorpay.com/${ifsc}`);
  if (status === 404) throw new Error(`No bank branch found for IFSC ${ifsc}.`);
  if (status !== 200 || typeof body !== "object" || body === null) {
    throw new Error(`IFSC service returned HTTP ${status}. Try again later.`);
  }
  const b = body as Record<string, unknown>;
  const s = (k: string) => (typeof b[k] === "string" && b[k] !== "" ? (b[k] as string) : null);
  return {
    ifsc, bank: s("BANK") ?? "", branch: s("BRANCH") ?? "", address: s("ADDRESS") ?? "",
    city: s("CITY") ?? "", district: s("DISTRICT") ?? "", state: s("STATE") ?? "",
    micr: s("MICR"), contact: s("CONTACT"), swift: s("SWIFT"),
    upi: b.UPI === true, neft: b.NEFT === true, rtgs: b.RTGS === true, imps: b.IMPS === true,
  };
}

export interface PostOffice { name: string; branchType: string; delivery: string; district: string; division: string; state: string }
export interface PincodeInfo { pincode: string; district: string; state: string; postOffices: PostOffice[] }

export async function lookupPincode(input: string): Promise<PincodeInfo> {
  const pincode = input.trim();
  if (!isValidPincodeFormat(pincode)) throw new Error(`'${input}' is not a valid Indian pincode (6 digits, not starting with 0).`);
  const { status, body } = await getJson(`https://api.postalpincode.in/pincode/${pincode}`);
  if (status !== 200 || !Array.isArray(body) || body.length === 0) {
    throw new Error(`Pincode service returned HTTP ${status}. Try again later.`);
  }
  const first = body[0] as { Status?: string; PostOffice?: Array<Record<string, string>> | null };
  if (first.Status !== "Success" || !first.PostOffice?.length) throw new Error(`No post offices found for pincode ${pincode}.`);
  const postOffices = first.PostOffice.map((p) => ({
    name: p.Name, branchType: p.BranchType, delivery: p.DeliveryStatus,
    district: p.District, division: p.Division, state: p.State,
  }));
  return { pincode, district: postOffices[0].district, state: postOffices[0].state, postOffices };
}
