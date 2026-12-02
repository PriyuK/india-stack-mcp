import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { validateGstin, validatePan, validateUpiId } from "./validators.js";
import { lookupIfsc, lookupPincode } from "./lookups.js";
import { HOLIDAY_SCOPE, GAZETTED_HOLIDAYS, holidayOn, holidaysFor, nextHolidays } from "./data/holidays.js";

export const VERSION = "0.1.0";

function ok(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}
function fail(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}
async function safe(fn: () => Promise<unknown> | unknown) {
  try { return ok(await fn()); } catch (e) { return fail(e instanceof Error ? e.message : String(e)); }
}

function todayInIndia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function createServer(): McpServer {
  const server = new McpServer({ name: "india-stack-mcp", version: VERSION });

  server.registerTool("lookup_ifsc", {
    title: "Look up IFSC code",
    description: "Get the bank, branch, address and supported payment modes (UPI/NEFT/RTGS/IMPS) for an Indian IFSC code.",
    inputSchema: { ifsc: z.string().describe("11-character IFSC code, e.g. HDFC0000001") },
  }, ({ ifsc }) => safe(() => lookupIfsc(ifsc)));

  server.registerTool("lookup_pincode", {
    title: "Look up pincode",
    description: "Get the district, state and post offices for a 6-digit Indian pincode (India Post data).",
    inputSchema: { pincode: z.string().describe("6-digit Indian pincode, e.g. 110001") },
  }, ({ pincode }) => safe(() => lookupPincode(pincode)));

  server.registerTool("validate_gstin", {
    title: "Validate GSTIN",
    description: "Check an Indian GST number offline: format, state code, embedded PAN and checksum. Does not confirm the registration is active.",
    inputSchema: { gstin: z.string().describe("15-character GSTIN, e.g. 27AAPFU0939F1ZV") },
  }, ({ gstin }) => safe(() => validateGstin(gstin)));

  server.registerTool("validate_pan", {
    title: "Validate PAN",
    description: "Check an Indian PAN's format offline and decode the holder type (individual, company, HUF, firm, trust...). Does not confirm the PAN exists.",
    inputSchema: { pan: z.string().describe("10-character PAN, e.g. ABCPE1234F") },
  }, ({ pan }) => safe(() => validatePan(pan)));

  server.registerTool("validate_upi_id", {
    title: "Validate UPI ID",
    description: "Check a UPI ID's format offline and name the app or bank behind its handle. Does not confirm the ID exists.",
    inputSchema: { upi_id: z.string().describe("UPI ID, e.g. priya@okaxis") },
  }, ({ upi_id }) => safe(() => validateUpiId(upi_id)));

  server.registerTool("india_holidays", {
    title: "Indian gazetted holidays",
    description: `List holidays for a year, check whether a date is a holiday, or get the next upcoming ones. ${HOLIDAY_SCOPE} Years available: ${Object.keys(GAZETTED_HOLIDAYS).join(", ")}.`,
    inputSchema: {
      year: z.number().int().optional().describe("List all holidays for this year"),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Check whether this date (YYYY-MM-DD) is a holiday"),
      upcoming: z.number().int().min(1).max(20).optional().describe("Return the next N holidays from today (India time)"),
    },
  }, ({ year, date, upcoming }) => safe(() => {
    if (date) {
      const hits = holidayOn(date);
      return { date, isHoliday: hits.length > 0, holidays: hits, scope: HOLIDAY_SCOPE };
    }
    if (year !== undefined) {
      const list = holidaysFor(year);
      if (!list) throw new Error(`No data for ${year}. Available years: ${Object.keys(GAZETTED_HOLIDAYS).join(", ")}.`);
      return { year, count: list.length, holidays: list, scope: HOLIDAY_SCOPE };
    }
    const from = todayInIndia();
    return { from, holidays: nextHolidays(from, upcoming ?? 5), scope: HOLIDAY_SCOPE };
  }));

  return server;
}
