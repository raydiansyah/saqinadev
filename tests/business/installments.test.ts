import { describe, expect, it } from "vitest";
import {
  addMonthsIso,
  INSTALLMENT_MONTHS,
  localTodayIso,
  splitEvenly,
  termRole,
} from "@/lib/billing/installments";

describe("splitEvenly", () => {
  it("adds up exactly, with the remainder on the last part", () => {
    expect(splitEvenly(1_000_000, 3)).toEqual([333_333, 333_333, 333_334]);
    for (const n of INSTALLMENT_MONTHS) {
      const parts = splitEvenly(17_500_000, n);
      expect(parts).toHaveLength(n);
      expect(parts?.reduce((a, b) => a + b, 0)).toBe(17_500_000);
    }
  });

  it("refuses a split that would leave a zero part, or bad input", () => {
    expect(splitEvenly(5, 6)).toBeNull();
    expect(splitEvenly(0, 3)).toBeNull();
    expect(splitEvenly(100, 0)).toBeNull();
    expect(splitEvenly(10.5, 3)).toBeNull();
  });
});

describe("addMonthsIso", () => {
  it("moves by calendar months and clamps the day", () => {
    expect(addMonthsIso("2026-01-15", 1)).toBe("2026-02-15");
    expect(addMonthsIso("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonthsIso("2028-01-31", 1)).toBe("2028-02-29");
    expect(addMonthsIso("2026-11-30", 3)).toBe("2027-02-28");
    expect(addMonthsIso("2026-12-10", 24)).toBe("2028-12-10");
  });

  it("returns null for something that is not a day", () => {
    expect(addMonthsIso("soon", 1)).toBeNull();
  });
});

describe("naming and dates", () => {
  it("calls the first term the down payment, then numbers the rest", () => {
    expect(termRole(0)).toEqual({ kind: "down" });
    expect(termRole(1)).toEqual({ kind: "term", number: 1 });
    expect(termRole(5)).toEqual({ kind: "term", number: 5 });
  });

  it("formats the reader's own day", () => {
    expect(localTodayIso(new Date(2026, 11, 7, 23, 59))).toBe("2026-12-07");
  });
});
