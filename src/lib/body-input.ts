/** Height and weight are optional: null means the field was left empty. */
export type HeightFields = { unit: "cm" | "ft"; cm: string; ft: string; inch: string };

const oneDecimal = (n: number) => Math.round(n * 10) / 10;
const inRange = (value: number, min: number, max: number) => Number.isFinite(value) && value >= min && value <= max;

/** Height in centimetres. NaN when something unreadable was typed. */
export function parseHeight({ unit, cm, ft, inch }: HeightFields): number | null {
  if (unit === "cm") return cm.trim() === "" ? null : oneDecimal(parseFloat(cm));
  if (ft.trim() === "" && inch.trim() === "") return null;
  return oneDecimal(parseFloat(ft) * 30.48 + parseFloat(inch.trim() || "0") * 2.54);
}

/** The same height written in the other unit, so switching never loses it. */
export function switchHeightUnit(fields: HeightFields, unit: HeightFields["unit"]): HeightFields {
  if (unit === fields.unit) return fields;
  const height = parseHeight(fields);
  const empty: HeightFields = { unit, cm: "", ft: "", inch: "" };
  if (height === null || !Number.isFinite(height)) return empty;
  if (unit === "cm") return { ...empty, cm: String(height) };
  const inches = oneDecimal(height / 2.54);
  return { ...empty, ft: String(Math.floor(inches / 12)), inch: String(oneDecimal(inches % 12)) };
}

/** Body weight in kilograms. NaN when something unreadable was typed. */
export function parseWeight(weight: string): number | null {
  return weight.trim() === "" ? null : parseFloat(weight);
}

export const isValidHeight = (heightCm: number | null) => heightCm === null || inRange(heightCm, 100, 250);
export const isValidBodyWeight = (kg: number | null) => kg === null || inRange(kg, 25, 400);
