import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../src/server.js";

const live = process.env.LIVE === "1";
let client: Client;

beforeAll(async () => {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer().connect(a);
  client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(b);
});
afterAll(async () => { await client.close(); });

const text = (r: any) => r.content[0].text as string;

describe("MCP server", () => {
  it("lists all six tools", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(
      ["india_holidays", "lookup_ifsc", "lookup_pincode", "validate_gstin", "validate_pan", "validate_upi_id"],
    );
  });
  it("validates a GSTIN over MCP", async () => {
    const r = await client.callTool({ name: "validate_gstin", arguments: { gstin: "27AAPFU0939F1ZV" } });
    expect(JSON.parse(text(r)).valid).toBe(true);
  });
  it("checks a holiday date over MCP", async () => {
    const r = await client.callTool({ name: "india_holidays", arguments: { date: "2026-01-26" } });
    expect(JSON.parse(text(r)).isHoliday).toBe(true);
  });
  it("returns a tool error for a malformed IFSC without hitting the network", async () => {
    const r: any = await client.callTool({ name: "lookup_ifsc", arguments: { ifsc: "BAD" } });
    expect(r.isError).toBe(true);
  });
  it.runIf(live)("looks up a real IFSC", async () => {
    const r = await client.callTool({ name: "lookup_ifsc", arguments: { ifsc: "HDFC0000001" } });
    expect(JSON.parse(text(r)).bank).toBe("HDFC Bank");
  });
  it.runIf(live)("looks up a real pincode", async () => {
    const r = await client.callTool({ name: "lookup_pincode", arguments: { pincode: "110001" } });
    expect(JSON.parse(text(r)).state).toBe("Delhi");
  });
});
