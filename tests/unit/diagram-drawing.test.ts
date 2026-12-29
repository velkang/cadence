import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FigureDrawing, gripPoints } from "@/components/diagram-figure";
import * as anatomy from "@/lib/diagrams/anatomy";
import { DIAGRAMS } from "@/lib/diagrams";
import { placeMarkers } from "@/lib/diagrams/markers";
import { FLOOR, solvePose, topOf } from "@/lib/diagrams/rig";

const { outlinePath, linePaths } = anatomy;
const shapes = Object.entries(anatomy).filter((entry): entry is [string, anatomy.Shape] => typeof entry[1] === "object");
const numbers = (path: string) => (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe("body shapes", () => {
  it.each(shapes)("%s draws a closed outline around its bone", (_, shape) => {
    const path = outlinePath({ from: [0, 0], to: [0, 30] }, shape);
    expect(path).toMatch(/^M.*Z$/);
    expect(numbers(path).every(Number.isFinite)).toBe(true);
    const across = shape.outline.map(([, v]) => v);
    expect(Math.min(...across)).toBeLessThan(0);
    expect(Math.max(...across)).toBeGreaterThan(0);
  });

  it("puts the front of the body on the right, and swaps it for the other side", () => {
    const shape: anatomy.Shape = { outline: [[0, 5], [1, 5]], lines: [[[0, 5], [1, 5]]] };
    const bone = { from: [0, 0], to: [0, 10] } as const;
    expect(numbers(outlinePath(bone, shape))[0]).toBe(5);
    expect(numbers(linePaths({ ...bone, side: -1 }, shape)[0])[0]).toBe(-5);
  });

  it("copes with a bone of no length", () => {
    expect(outlinePath({ from: [5, 5], to: [5, 5] }, anatomy.FIST)).not.toContain("NaN");
  });
});

describe("numbered markers", () => {
  it.each(Object.entries(DIAGRAMS))("%s keeps its numbers apart and inside the picture", (_, diagram) => {
    const top = topOf([diagram.start, diagram.finish]);
    for (const on of ["start", "finish"] as const) {
      const figure = solvePose(diagram[on]);
      const cues = diagram.cues.map((cue, i) => ({ cue, number: i + 1 })).filter(({ cue }) => cue.on === on);
      const placed = placeMarkers(figure, cues, gripPoints(figure, on === "finish" ? diagram.finishGrip ?? diagram.grip : diagram.grip), top);
      placed.forEach(({ point: [x, y] }, i) => {
        expect.soft(x).toBeGreaterThan(8);
        expect.soft(x).toBeLessThan(152);
        expect.soft(y).toBeGreaterThan(top + 8);
        expect.soft(y).toBeLessThan(FLOOR);
        for (const other of placed.slice(i + 1)) {
          expect.soft(Math.hypot(x - other.point[0], y - other.point[1])).toBeGreaterThanOrEqual(18);
        }
      });
    }
  });
});

describe("hands", () => {
  const draw = (slug: string) => {
    const { finish, grip, finishGrip = grip } = DIAGRAMS[slug];
    return renderToStaticMarkup(
      createElement(FigureDrawing, { figure: solvePose(finish), front: finish.view === "front", grip: finishGrip }),
    );
  };
  const hands = (markup: string) => markup.split('data-part="hand"').length - 1;

  it("shows the bending hand in a wrist extension, under the weight", () => {
    const markup = draw("wrist-extension");
    expect(hands(markup)).toBeGreaterThan(0);
    expect(markup.lastIndexOf('data-part="hand"')).toBeLessThan(markup.lastIndexOf("<circle"));
  });

  it("puts the free hand behind the head in a side bend", () => {
    const markup = draw("dumbbell-side-bend");
    expect(hands(markup)).toBe(1);
    expect(markup.indexOf('data-part="hand"')).toBeLessThan(markup.indexOf("fill-card"));
  });

  it("rests the free hand on top of the front thigh in a one-arm row", () => {
    const markup = draw("one-arm-dumbbell-row");
    const beforeHand = markup.slice(0, markup.indexOf('data-part="hand"'));
    expect(hands(markup)).toBe(2);
    expect(beforeHand.split("stroke-ink-2").length - 1).toBeGreaterThanOrEqual(3);
  });
});
