import { describe, expect, it } from "vitest";
import { isValidHeight, isValidBodyWeight, parseHeight, parseWeight, switchHeightUnit } from "@/lib/body-input";

describe("height and weight fields", () => {
  it("treats empty fields as not given", () => {
    expect(parseHeight({ unit: "cm", cm: " ", ft: "", inch: "" })).toBeNull();
    expect(parseHeight({ unit: "ft", cm: "", ft: "", inch: "" })).toBeNull();
    expect(parseWeight("  ")).toBeNull();
  });

  it("reads centimetres, feet and inches, and kilograms", () => {
    expect(parseHeight({ unit: "cm", cm: "172.44", ft: "", inch: "" })).toBe(172.4);
    expect(parseHeight({ unit: "ft", cm: "", ft: "5", inch: "8" })).toBe(172.7);
    expect(parseHeight({ unit: "ft", cm: "", ft: "6", inch: "" })).toBe(182.9);
    expect(parseWeight("75.5")).toBe(75.5);
  });

  it("carries a typed height over when the unit changes", () => {
    const feet = switchHeightUnit({ unit: "cm", cm: "180", ft: "", inch: "" }, "ft");
    expect(feet).toEqual({ unit: "ft", cm: "", ft: "5", inch: "10.9" });
    expect(parseHeight(feet)).toBeCloseTo(180, 0);
    expect(switchHeightUnit({ unit: "ft", cm: "", ft: "6", inch: "" }, "cm")).toEqual({ unit: "cm", cm: "182.9", ft: "", inch: "" });
    expect(switchHeightUnit({ unit: "cm", cm: "182.8", ft: "", inch: "" }, "ft")).toMatchObject({ ft: "6", inch: "0" });
    expect(switchHeightUnit({ unit: "cm", cm: "", ft: "", inch: "" }, "ft")).toEqual({ unit: "ft", cm: "", ft: "", inch: "" });
  });

  it("accepts missing values and rejects unreadable or impossible ones", () => {
    expect(isValidHeight(null)).toBe(true);
    expect(isValidBodyWeight(null)).toBe(true);
    expect(isValidHeight(parseHeight({ unit: "cm", cm: "tall", ft: "", inch: "" }))).toBe(false);
    expect(isValidHeight(parseHeight({ unit: "ft", cm: "", ft: "", inch: "8" }))).toBe(false);
    expect([99, 251].map(isValidHeight)).toEqual([false, false]);
    expect([24, 401].map(isValidBodyWeight)).toEqual([false, false]);
  });
});
