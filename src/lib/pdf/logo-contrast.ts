import { inflateSync } from "node:zlib";

/**
 * Paper is white, so a light logo (white or pale on a transparent background, made for a dark
 * screen) would vanish in print. This reads a PNG and says how light its visible pixels are, so the
 * PDF can set such a logo on a dark plate. No image library: a PNG is a zlib stream of filtered rows.
 */

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
const MAX_SAMPLES = 60_000;

/** Above this average lightness (0 black, 1 white) a logo is set on a dark plate. */
export const LIGHT_LOGO = 0.72;

const paeth = (a: number, b: number, c: number) => {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

/** Average lightness of the visible pixels, weighted by opacity; null when it cannot be read. */
export function pngLightness(data: Buffer): number | null {
  try {
    if (data.length < 33 || !data.subarray(0, 8).equals(SIGNATURE)) return null;
    let width = 0;
    let height = 0;
    let depth = 0;
    let type = 0;
    let palette: Buffer | null = null;
    let trns: Buffer | null = null;
    const idat: Buffer[] = [];
    for (let at = 8; at + 8 <= data.length; ) {
      const len = data.readUInt32BE(at);
      const name = data.toString("latin1", at + 4, at + 8);
      const body = data.subarray(at + 8, at + 8 + len);
      if (name === "IHDR") {
        width = body.readUInt32BE(0);
        height = body.readUInt32BE(4);
        depth = body[8];
        type = body[9];
        if (body[12] !== 0) return null; // interlaced: not worth decoding
      } else if (name === "PLTE") palette = body;
      else if (name === "tRNS") trns = body;
      else if (name === "IDAT") idat.push(body);
      else if (name === "IEND") break;
      at += 12 + len;
    }
    const channels = CHANNELS[type];
    if (!channels || width < 1 || height < 1 || (depth !== 8 && depth !== 16)) return null;
    if (type === 3 && depth !== 8) return null;
    if (width * height > 40_000_000) return null;

    const raw = inflateSync(Buffer.concat(idat));
    const bpp = (channels * depth) / 8;
    const stride = width * bpp;
    if (raw.length < (stride + 1) * height) return null;

    const step = Math.max(1, Math.floor(Math.sqrt((width * height) / MAX_SAMPLES)));
    let prev = Buffer.alloc(stride);
    let weight = 0;
    let light = 0;
    for (let y = 0; y < height; y++) {
      const filter = raw[y * (stride + 1)];
      const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
      for (let i = 0; i < stride; i++) {
        const a = i >= bpp ? line[i - bpp] : 0;
        const b = prev[i];
        const c = i >= bpp ? prev[i - bpp] : 0;
        const add =
          filter === 0
            ? 0
            : filter === 1
              ? a
              : filter === 2
                ? b
                : filter === 3
                  ? (a + b) >> 1
                  : paeth(a, b, c);
        line[i] = (line[i] + add) & 255;
      }
      prev = line;
      if (y % step !== 0) continue;
      for (let x = 0; x < width; x += step) {
        const o = x * bpp;
        const at8 = (k: number) => line[o + (k * depth) / 8];
        let r: number;
        let g: number;
        let b: number;
        let alpha = 255;
        if (type === 2 || type === 6) {
          r = at8(0);
          g = at8(1);
          b = at8(2);
          if (type === 6) alpha = at8(3);
        } else if (type === 0 || type === 4) {
          r = g = b = at8(0);
          if (type === 4) alpha = at8(1);
        } else {
          const index = line[o];
          r = palette?.[index * 3] ?? 0;
          g = palette?.[index * 3 + 1] ?? 0;
          b = palette?.[index * 3 + 2] ?? 0;
          alpha = trns && index < trns.length ? trns[index] : 255;
        }
        const w = alpha / 255;
        weight += w;
        light += w * ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255);
      }
    }
    // Next to nothing visible: nothing to protect.
    return weight < 1 ? null : light / weight;
  } catch {
    return null;
  }
}

/** True when the logo would be lost on white paper and needs a dark plate behind it. */
export function needsDarkPlate(logo: { data: Buffer; format: "png" | "jpg" }): boolean {
  if (logo.format !== "png") return false; // a JPEG has no transparency: its own background shows
  const lightness = pngLightness(logo.data);
  return lightness !== null && lightness >= LIGHT_LOGO;
}
