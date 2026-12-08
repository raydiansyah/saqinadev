import { describe, expect, it } from "vitest";
import { formatActivityCursor, parseActivityCursor } from "@/lib/activity/service";

const id = "0b9f3a52-6d0e-4a58-9c1f-3f1d2f6b7a10";

describe("activity cursor", () => {
  it("round-trips", () => {
    const createdAt = new Date("2026-12-01T10:20:30.123Z");
    expect(parseActivityCursor(formatActivityCursor({ createdAt, id }))).toEqual({ createdAt, id });
  });

  it("falls back to the newest page when malformed", () => {
    for (const bad of [undefined, 42, "", "nope", "2026-12-01T00:00:00Z_not-a-uuid", `x_${id}`])
      expect(parseActivityCursor(bad)).toBeUndefined();
  });
});
