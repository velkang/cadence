import { LEG_DIAGRAMS } from "./legs";
import type { Diagram } from "./types";
import { UPPER_DIAGRAMS } from "./upper";

export type { Diagram } from "./types";

export const DIAGRAMS: Readonly<Record<string, Diagram>> = { ...LEG_DIAGRAMS, ...UPPER_DIAGRAMS };

export function getDiagram(slug: string): Diagram | undefined {
  return DIAGRAMS[slug];
}
