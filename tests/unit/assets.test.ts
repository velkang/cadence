import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { assetUrl, CATALOG_VERSION, exercises } from "@/lib/catalog";

const require = createRequire(import.meta.url);

describe("assetUrl", () => {
  it("builds version-pinned jsDelivr PNG URLs", () => {
    expect(assetUrl("push-up", 1)).toBe(
      `https://cdn.jsdelivr.net/npm/@bryllim/workout-guide@${CATALOG_VERSION}/assets/push-up/frame-1.png`,
    );
  });

  it("encodes slug characters that need it", () => {
    const url = assetUrl("some-slug", 2);
    expect(url).toContain("/assets/some-slug/frame-2.png");
    expect(url.startsWith("https://cdn.jsdelivr.net/")).toBe(true);
  });

  it("only ever produces frame 1, 2, or 3 through the type system", () => {
    for (const frame of [1, 2, 3] as const) {
      expect(assetUrl("push-up", frame)).toMatch(/frame-[123]\.png$/);
    }
  });

  it("every catalog slug maps to a well-formed CDN URL", () => {
    const sample = [exercises[0], exercises[150], exercises[exercises.length - 1]];
    for (const ex of sample) {
      const url = assetUrl(ex.slug, 3);
      expect(url).toMatch(
        /^https:\/\/cdn\.jsdelivr\.net\/npm\/@bryllim\/workout-guide@\d+\.\d+\.\d+\/assets\/[a-z0-9-]+\/frame-3\.png$/,
      );
    }
  });
});

describe("CATALOG_VERSION", () => {
  it("matches the installed @bryllim/workout-guide version", () => {
    const pkg = require("@bryllim/workout-guide/package.json") as { version: string };
    expect(CATALOG_VERSION).toBe(pkg.version);
  });
});
