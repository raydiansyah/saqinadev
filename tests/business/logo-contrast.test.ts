import { readFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { needsDarkPlate, pngLightness } from "@/lib/pdf/logo-contrast";

/** A solid-colour RGBA PNG; the decoder does not check CRCs, so zeros will do. */
function png(width: number, height: number, [r, g, b, a]: number[]): Buffer {
  const chunk = (name: string, body: Buffer) => {
    const out = Buffer.alloc(12 + body.length);
    out.writeUInt32BE(body.length, 0);
    out.write(name, 4, "latin1");
    body.copy(out, 8);
    return out;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const rows = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) rows.set([r, g, b, a], y * (width * 4 + 1) + 1 + x * 4);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

describe("light logos on white paper", () => {
  it("measures how light the visible pixels are", () => {
    expect(pngLightness(png(8, 8, [255, 255, 255, 255]))).toBeCloseTo(1, 2);
    expect(pngLightness(png(8, 8, [0, 0, 0, 255]))).toBeCloseTo(0, 2);
  });

  it("ignores transparent pixels", () => {
    expect(pngLightness(png(8, 8, [255, 255, 255, 0]))).toBeNull();
  });

  it("puts a white or pale logo on a dark plate, and leaves a dark one alone", () => {
    expect(needsDarkPlate({ data: png(16, 16, [255, 255, 255, 255]), format: "png" })).toBe(true);
    expect(needsDarkPlate({ data: png(16, 16, [235, 230, 224, 255]), format: "png" })).toBe(true);
    expect(needsDarkPlate({ data: png(16, 16, [31, 27, 24, 255]), format: "png" })).toBe(false);
    expect(needsDarkPlate({ data: png(16, 16, [255, 90, 60, 255]), format: "png" })).toBe(false);
  });

  it("does not guess about things it cannot read", () => {
    expect(needsDarkPlate({ data: Buffer.from("not an image"), format: "png" })).toBe(false);
    expect(needsDarkPlate({ data: png(4, 4, [255, 255, 255, 255]), format: "jpg" })).toBe(false);
  });

  it("keeps Saqina's own mark visible: the dark one needs no plate", () => {
    const dir = join(process.cwd(), "public", "brand");
    const dark = needsDarkPlate({ data: readFileSync(join(dir, "logo-mark.png")), format: "png" });
    const light = needsDarkPlate({
      data: readFileSync(join(dir, "logo-mark-light.png")),
      format: "png",
    });
    expect(dark).toBe(false);
    expect(light).toBe(true);
  });
});
