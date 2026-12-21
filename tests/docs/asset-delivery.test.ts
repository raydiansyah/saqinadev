import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/docs/assets/[audience]/[name]/route";

const { getActor, canReadDocs } = vi.hoisted(() => ({
  getActor: vi.fn(),
  canReadDocs: vi.fn(),
}));

vi.mock("@/lib/auth/server", () => ({ getActor }));
vi.mock("@/lib/docs/access", () => ({ canReadDocs }));

const actor = { id: "test-reader" };

function getScreenshot(name: string) {
  return GET(new Request("https://example.test"), {
    params: Promise.resolve({ audience: "client", name }),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  getActor.mockResolvedValue(actor);
  canReadDocs.mockResolvedValue(true);
});

describe("private guide screenshots", () => {
  it("serves the smaller WebP without enabling a shared cache", async () => {
    const webp = await getScreenshot("portal-01-dashboard.webp");
    const png = await getScreenshot("portal-01-dashboard.png");
    expect(webp.status).toBe(200);
    expect(webp.headers.get("content-type")).toBe("image/webp");
    expect(webp.headers.get("cache-control")).toBe("private, max-age=3600");
    expect(webp.headers.get("x-content-type-options")).toBe("nosniff");
    expect(png.status).toBe(200);
    expect(png.headers.get("content-type")).toBe("image/png");
    const bytes = Buffer.from(await webp.arrayBuffer());
    expect(bytes.toString("ascii", 8, 12)).toBe("WEBP");
    expect(bytes.length).toBeLessThan((await png.arrayBuffer()).byteLength);
    expect(canReadDocs).toHaveBeenCalledWith(actor, "client");
  });

  it("uses the same access checks for WebP and legacy PNG links", async () => {
    for (const name of ["portal-01-dashboard.webp", "portal-01-dashboard.png"]) {
      getActor.mockResolvedValueOnce(null);
      expect((await getScreenshot(name)).status).toBe(401);
      canReadDocs.mockResolvedValueOnce(false);
      expect((await getScreenshot(name)).status).toBe(404);
    }
    expect((await getScreenshot("missing.webp")).status).toBe(404);
  });
});
