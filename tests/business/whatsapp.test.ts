import { describe, expect, it } from "vitest";
import { invoiceReminderText, waLink } from "@/lib/whatsapp";

const facts = {
  sender: "Studio Biru",
  client: "PT ABC",
  number: "INV-2026-001",
  amount: "Rp 1.000.000",
  due: "1 October 2026",
  project: "Website",
  link: "https://saqina.dev/en/portal/projects/web/invoices/abc",
  overdue: false,
};

describe("waLink", () => {
  it("opens a chat with the number in international form and the text encoded", () => {
    const url = waLink("0812-3456-7890", "Halo & terima kasih\nSampai jumpa");
    expect(url).toBe(
      "https://wa.me/6281234567890?text=Halo%20%26%20terima%20kasih%0ASampai%20jumpa",
    );
  });

  it("reads the common ways a number is written", () => {
    for (const phone of ["+62 812 3456 7890", "6281234567890", "81234567890"])
      expect(waLink(phone, "x")).toContain("https://wa.me/6281234567890?");
  });

  it("returns nothing for a number it cannot place", () => {
    for (const phone of ["", "  ", "call me maybe", "12345", null, undefined])
      expect(waLink(phone, "x")).toBeNull();
  });
});

describe("invoiceReminderText", () => {
  it("names the sender, the invoice, the amount and the portal link", () => {
    const text = invoiceReminderText("en", facts);
    expect(text).toContain("Hello PT ABC,");
    expect(text).toContain("Studio Biru");
    expect(text).toContain(
      "invoice INV-2026-001 for Rp 1.000.000 (Website) is due on 1 October 2026.",
    );
    expect(text).toContain(facts.link);
  });

  it("says an overdue invoice is still open, in Indonesian when asked", () => {
    expect(invoiceReminderText("en", { ...facts, overdue: true })).toContain("still open");
    const id = invoiceReminderText("id", { ...facts, overdue: true, client: null });
    expect(id.startsWith("Halo, pengingat dari Studio Biru")).toBe(true);
    expect(id).toContain("sudah lewat jatuh tempo");
    expect(id).toContain("Terima kasih.");
  });

  it("leaves out the date when the invoice has none", () => {
    expect(invoiceReminderText("en", { ...facts, due: "" })).toContain("(Website) is due.");
  });
});
