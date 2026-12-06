import { describe, expect, it } from "vitest";
import { renderWhiteLabelTemplate, type WhiteLabelVars } from "@/lib/white-label/template";

const full: WhiteLabelVars = {
  customerName: "PT Biru Digital",
  taxNumber: "01.234.567.8-901.000",
  address: "Jl. Mawar 1, Jakarta",
  contactName: "Sari Dewi",
  contactEmail: "sari@biru.test",
  brandName: "Biru Studio",
  basis: "agreement",
  reference: "WL-2026-007",
  validUntil: "2027-06-30",
  date: "2026-11-15",
};

describe("renderWhiteLabelTemplate", () => {
  it("fills every variable from the customer's record", () => {
    const text = renderWhiteLabelTemplate("en", full);
    for (const value of [
      "PT Biru Digital",
      "01.234.567.8-901.000",
      "Jl. Mawar 1, Jakarta",
      "Sari Dewi",
      "sari@biru.test",
      "Biru Studio",
      "WL-2026-007",
      "30 June 2027",
      "15 November 2026",
    ])
      expect(text).toContain(value);
    expect(text).toContain("This agreement, signed by both parties");
  });

  it("keeps a visible placeholder for what the record does not have, never a guess", () => {
    const text = renderWhiteLabelTemplate("en", {
      ...full,
      customerName: null,
      taxNumber: "  ",
      address: null,
      contactName: null,
      contactEmail: null,
      brandName: null,
      basis: null,
      reference: null,
      validUntil: null,
    });
    for (const p of [
      "[CUSTOMER NAME]",
      "[TAX NUMBER]",
      "[ADDRESS]",
      "[CONTACT NAME]",
      "[EMAIL]",
      "[BRAND NAME]",
      "[REFERENCE NUMBER]",
      "[PAID PLAN OR AGREEMENT]",
    ])
      expect(text).toContain(p);
    expect(text).toContain("No end date");
  });

  it("lists what is never hidden, and what may be branded, from the policy", () => {
    const text = renderWhiteLabelTemplate("en", full);
    expect(text).toContain("the team area always shows Saqina");
    expect(text).toContain("the portal name");
    expect(text).toContain("Closing deletes nothing");
  });

  it("writes the same agreement in Indonesian", () => {
    const text = renderWhiteLabelTemplate("id", full);
    expect(text.startsWith("# Perjanjian white label")).toBe(true);
    expect(text).toContain("PT Biru Digital");
    expect(text).toContain("15 November 2026".replace("November", "November"));
    expect(text).toContain("Penutupan tidak menghapus apa pun");
  });
});
