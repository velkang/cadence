import type { Point, Pose } from "./rig";

/** Where the weight is held. An angle draws the dumbbell side-on; "end" shows its round end. */
export type Grip = {
  hold: "each" | "near" | "both";
  angle: number | "end";
};

export type Joint = "head" | "shoulder" | "elbow" | "hand" | "back" | "hip" | "knee" | "foot";

export type Cue = {
  text: string;
  joint: Joint;
  /** Which picture carries the number. */
  on: "start" | "finish";
};

export type Diagram = {
  start: Pose;
  finish: Pose;
  /** What the moving figure repeats, when it isn't start to finish. */
  motion?: readonly [Pose, Pose];
  grip: Grip;
  /** When the grip turns during the movement. */
  finishGrip?: Grip;
  /** Bows the movement arrow away from a straight line. */
  curve?: number;
  labels?: readonly [string, string];
  cues: readonly [Cue, Cue, Cue];
  /** Something to sit or stand on: the seat's centre, or the top of the book. */
  prop?: { kind: "chair" | "book"; at: Point };
};

export const cue = (on: Cue["on"], joint: Joint, text: string): Cue => ({ on, joint, text });
