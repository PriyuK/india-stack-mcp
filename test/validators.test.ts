import { describe, expect, it } from "vitest";
import { gstinCheckDigit, isValidIfscFormat, isValidPincodeFormat, validateGstin, validatePan, validateUpiId } from "../src/validators.js";

describe("validatePan", () => {
  it("accepts a well-formed individual PAN", () => {
    expect(validatePan("abcpe1234f")).toMatchObject({ valid: true, pan: "ABCPE1234F", holderType: "Individual (Person)" });
  });
  it("decodes company PANs", () => {
    expect(validatePan("AAACR5055K").holderType).toBe("Company");
  });
  it("rejects bad shape", () => {
    expect(validatePan("ABCDE12345").valid).toBe(false);
  });
  it("rejects unknown holder type", () => {
    expect(validatePan("ABCZE1234F").valid).toBe(false);
  });
});

describe("validateGstin", () => {
  it("accepts a GSTIN with a correct checksum", () => {
    const r = validateGstin("27AAPFU0939F1ZV");
    expect(r.valid).toBe(true);
    expect(r.state).toBe("Maharashtra");
    expect(r.pan).toBe("AAPFU0939F");
    expect(r.panHolderType).toBe("Firm");
  });
  it("rejects a wrong checksum and says what it should be", () => {
    const r = validateGstin("27AAPFU0939F1ZA");
    expect(r.valid).toBe(false);
    expect(r.reason).toContain("'V'");
  });
  it("rejects unknown state codes", () => {
    const body = "28AAPFU0939F1Z";
    expect(validateGstin(body + gstinCheckDigit(body)).reason).toMatch(/state code/);
  });
  it("round-trips the check digit for generated GSTINs", () => {
    for (const body of ["29ABCPE1234F1Z", "07AAACR5055K1Z", "33AABCT1332L2Z"]) {
      expect(validateGstin(body + gstinCheckDigit(body)).valid).toBe(true);
    }
  });
});

describe("validateUpiId", () => {
  it("accepts and names known handles", () => {
    expect(validateUpiId("priya.s@okaxis")).toMatchObject({ valid: true, handle: "okaxis", provider: "Google Pay (Axis Bank)" });
  });
  it("accepts unknown but well-formed handles", () => {
    expect(validateUpiId("shop123@newbank").valid).toBe(true);
  });
  it("rejects malformed ids", () => {
    for (const bad of ["noatsign", "a@b", "@okaxis", "name@ok axis", "name@1bank"]) {
      expect(validateUpiId(bad).valid).toBe(false);
    }
  });
});

describe("format helpers", () => {
  it("checks IFSC format", () => {
    expect(isValidIfscFormat("hdfc0000001")).toBe(true);
    expect(isValidIfscFormat("HDFC1000001")).toBe(false);
  });
  it("checks pincode format", () => {
    expect(isValidPincodeFormat("110001")).toBe(true);
    expect(isValidPincodeFormat("010001")).toBe(false);
    expect(isValidPincodeFormat("11000")).toBe(false);
  });
});
