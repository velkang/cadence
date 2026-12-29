import { FLOOR, middle, type Figure, type Limb, type Point } from "./rig";
import type { Cue, Joint } from "./types";

/** Two numbers closer than this would touch. */
const MARKER_GAP = 18;

function jointPoint(figure: Figure, joint: Joint): Point {
  switch (joint) {
    case "head": return figure.head;
    case "shoulder": return figure.arms[1][0];
    case "elbow": return figure.arms[0][1];
    case "hand": return figure.hands[0];
    case "back": return middle(figure.shoulder, figure.hip);
    case "hip": return figure.hip;
    case "knee": return figure.legs[0][1];
    case "foot": return figure.legs[0][2];
  }
}

/** Numbers sit beside the joint, on whichever side has room. */
export function placeMarkers(figure: Figure, cues: readonly { cue: Cue; number: number }[], weights: readonly Point[], top: number) {
  const body = [
    ...weights,
    ...figure.arms.flat(), ...figure.legs.flat(), figure.head, figure.shoulder, figure.hip,
    middle(figure.shoulder, figure.hip),
    ...[...figure.arms, ...figure.legs].flatMap(([a, b, c]: Limb) => [middle(a, b), middle(b, c)]),
  ];
  return cues.reduce<{ point: Point; number: number }[]>((placed, { cue, number }) => {
    const [x, y] = jointPoint(figure, cue.joint);
    const taken = [...body, ...placed.map((p) => p.point)];
    const options = Array.from({ length: 16 }, (_, i): Point => {
      const angle = (i * Math.PI) / 8;
      return [x + Math.cos(angle) * 21, y + Math.sin(angle) * 21];
    }).filter(([px, py]) => px > 9 && px < 151 && py > top + 9 && py < FLOOR - 7);
    const room = ([px, py]: Point) => Math.min(...taken.map(([bx, by]) => Math.hypot(px - bx, py - by)));
    const clear = options.filter(([px, py]) => placed.every(({ point }) => Math.hypot(px - point[0], py - point[1]) >= MARKER_GAP));
    const choices = clear.length > 0 ? clear : options;
    const best = choices.reduce((a, b) => (room(b) > room(a) ? b : a), choices[0]);
    return [...placed, { point: best, number }];
  }, []);
}
