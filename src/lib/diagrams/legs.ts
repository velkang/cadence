import type { Pose } from "./rig";
import { cue, type Diagram } from "./types";

// Side view, standing with a dumbbell in each hand
const STAND: Pose = { view: "side", hip: [80, 85.2], hands: [[82, 88], [82, 88]], feet: [[78, 152], [80, 152]] };
const FRONT: Pose = { view: "front", hip: [80, 85.2], hands: [[56, 86], [104, 86]], feet: [[70, 152], [90, 152]] };

const each = (angle: number | "end") => ({ hold: "each", angle }) as const;
const both = (angle: number | "end") => ({ hold: "both", angle }) as const;

const SPLIT_LOW: Pose = {
  view: "side", hip: [76, 115], hands: [[78, 117], [78, 117]], feet: [[106, 152], [44, 148]], toes: [0, 55],
};
const LUNGE_LOW: Pose = {
  view: "side", hip: [74, 115], hands: [[76, 117], [76, 117]], feet: [[104, 152], [48, 148]], toes: [0, 55],
};
const WIDE_STAND: Pose = {
  view: "front", hip: [80, 91], hands: [[77, 93], [83, 93]], feet: [[48, 152], [112, 152]], elbows: [1, -1],
};

export const LEG_DIAGRAMS: Record<string, Diagram> = {
  "goblet-squat": {
    start: { view: "side", hip: [78, 86], hands: [[96, 56], [96, 56]], feet: [[78, 152], [82, 152]] },
    finish: { view: "side", hip: [56, 122], lean: 24, headLean: 10, hands: [[93, 94], [93, 94]], feet: [[78, 152], [82, 152]] },
    grip: both(90),
    cues: [
      cue("start", "hand", "Hold one dumbbell upright, close to your chest."),
      cue("finish", "hip", "Sit down between your knees until your thighs are level."),
      cue("finish", "foot", "Keep your heels flat and push through them to stand."),
    ],
  },
  "heel-elevated-goblet-squat": {
    start: { view: "side", hip: [78, 84], hands: [[96, 54], [96, 54]], feet: [[78, 149], [82, 149]], toes: [28, 28] },
    finish: { view: "side", hip: [62, 122], lean: 14, headLean: 6, hands: [[92, 92], [92, 92]], feet: [[78, 149], [82, 149]], toes: [28, 28] },
    grip: both(90),
    prop: { kind: "book", at: [77, 153] },
    cues: [
      cue("start", "foot", "Rest your heels on a thick book, about 3 to 5 cm high."),
      cue("finish", "knee", "Let your knees travel forward over your toes."),
      cue("finish", "back", "Keep your chest tall all the way down."),
    ],
  },
  "dumbbell-sumo-squat": {
    start: WIDE_STAND,
    finish: { view: "front", hip: [80, 116], hands: [[77, 118], [83, 118]], feet: [[48, 152], [112, 152]] },
    grip: both(90),
    cues: [
      cue("start", "foot", "Stand wide with your toes turned out."),
      cue("finish", "knee", "Push your knees out in line with your toes."),
      cue("finish", "back", "Drop straight down with your chest up."),
    ],
  },
  "dumbbell-sumo-deadlift": {
    start: { view: "front", hip: [80, 112], hands: [[63, 114], [97, 114]], feet: [[48, 152], [112, 152]] },
    finish: { ...WIDE_STAND, hands: [[63, 91], [97, 91]] },
    grip: each(0),
    cues: [
      cue("start", "back", "Start low with a flat back and arms straight."),
      cue("start", "foot", "Stand wide and press the floor away."),
      cue("finish", "hip", "Stand tall and squeeze your glutes."),
    ],
  },
  "dumbbell-romanian-deadlift": {
    start: { ...STAND, hands: [[90, 87], [90, 87]] },
    finish: { view: "side", hip: [60, 92], lean: 72, headLean: 66, hands: [[94, 122], [94, 122]], feet: [[78, 152], [80, 152]] },
    grip: each("end"),
    cues: [
      cue("start", "knee", "Bend your knees slightly and keep them there."),
      cue("finish", "hip", "Push your hips back as if closing a door."),
      cue("finish", "back", "Keep your back flat and the weights close to your legs."),
    ],
  },
  "single-leg-romanian-deadlift": {
    start: { ...STAND, hip: [90, 85.2], hands: [[92, 88], [92, 88]], feet: [[88, 152], [90, 152]] },
    finish: {
      view: "side", hip: [82, 88], lean: 80, headLean: 70, hands: [[122, 124], [122, 124]],
      feet: [[88, 152], [17, 76]], knees: [-1, 1], toes: [0, 95],
    },
    grip: each("end"),
    cues: [
      cue("start", "foot", "Put your weight on one foot."),
      cue("finish", "hip", "Hinge at the hip and keep both hips level."),
      cue("finish", "back", "Move your back and rear leg together as one line."),
    ],
  },
  "split-squat": {
    start: { view: "side", hip: [76, 93], hands: [[78, 95], [78, 95]], feet: [[106, 152], [44, 148]], toes: [0, 55] },
    finish: SPLIT_LOW,
    grip: each("end"),
    cues: [
      cue("start", "foot", "Take a long step and stay on the ball of your back foot."),
      cue("finish", "knee", "Keep your front knee over your foot."),
      cue("finish", "hip", "Drop straight down, then push up through the front foot."),
    ],
  },
  "reverse-lunge": {
    start: { ...STAND, hip: [108, 85.2], hands: [[110, 88], [110, 88]], feet: [[106, 152], [108, 152]] },
    finish: { ...SPLIT_LOW, lean: 6 },
    grip: each("end"),
    cues: [
      cue("start", "back", "Stand tall with a dumbbell in each hand."),
      cue("finish", "foot", "Step one foot back and lower under control."),
      cue("finish", "knee", "Push through the front foot to stand up again."),
    ],
  },
  "walking-lunge": {
    start: { ...STAND, hip: [48, 86], hands: [[50, 88], [50, 88]], feet: [[46, 152], [48, 148]], toes: [0, 25] },
    finish: LUNGE_LOW,
    grip: each("end"),
    cues: [
      cue("start", "back", "Stand tall with space in front of you."),
      cue("finish", "knee", "Step forward and lower until both knees are bent square."),
      cue("finish", "foot", "Bring the back foot through into the next step."),
    ],
  },
  "dumbbell-lateral-lunge": {
    start: { ...FRONT, hip: [116, 85.2], hands: [[92, 86], [140, 86]], knees: [1, -1], feet: [[110, 152], [122, 152]] },
    finish: { view: "front", hip: [62, 112], lean: 8, hands: [[46, 116], [88, 112]], feet: [[42, 152], [122, 152]], knees: [1, -1], elbows: [1, -1] },
    grip: each("end"),
    cues: [
      cue("start", "foot", "Start with your feet together."),
      cue("finish", "hip", "Step wide and sit back over the bent leg."),
      cue("finish", "foot", "Keep the other leg straight and both feet flat."),
    ],
  },
  "dumbbell-curtsy-lunge": {
    start: { ...FRONT, hip: [76, 85.2], hands: [[52, 86], [100, 86]], feet: [[66, 152], [86, 152]], knees: [1, 1] },
    finish: { view: "front", hip: [70, 108], hands: [[44, 108], [96, 108]], feet: [[66, 152], [46, 147]], knees: [1, 1], kneeOut: [0.35, 0.35], toes: [150, 80] },
    grip: each("end"),
    cues: [
      cue("start", "back", "Stand tall with your feet hip-width apart."),
      cue("finish", "foot", "Step one foot back and across behind the other."),
      cue("finish", "hip", "Keep your hips facing forward as you lower."),
    ],
  },
  "dumbbell-glute-bridge": {
    start: {
      view: "side", hip: [82, 147], lean: -90, headLean: -90, hands: [[74, 136], [74, 136]],
      feet: [[118, 152], [120, 152]], knees: [-1, -1], elbows: [-1, -1],
    },
    finish: {
      view: "side", hip: [80, 124], lean: -118, headLean: -90, hands: [[76, 112], [76, 112]],
      feet: [[118, 152], [120, 152]], knees: [-1, -1], elbows: [-1, -1],
    },
    grip: both("end"),
    cues: [
      cue("start", "hand", "Rest the dumbbell across your hips and hold it there."),
      cue("start", "foot", "Bend your knees and keep your feet flat."),
      cue("finish", "hip", "Lift until shoulders, hips and knees make a line. Squeeze for a second."),
    ],
  },
  "farmer-carry": {
    start: STAND,
    finish: { view: "side", hip: [80, 87], hands: [[82, 90], [82, 90]], feet: [[98, 152], [58, 146]], toes: [-12, 45] },
    motion: [
      { view: "side", hip: [80, 87], hands: [[82, 90], [82, 90]], feet: [[95, 152], [65, 150]], toes: [0, 20] },
      { view: "side", hip: [80, 87], hands: [[82, 90], [82, 90]], feet: [[65, 150], [95, 152]], toes: [20, 0] },
    ],
    grip: each("end"),
    labels: ["Lift", "Walk"],
    cues: [
      cue("start", "shoulder", "Stand tall and pull your shoulders back and down."),
      cue("finish", "foot", "Walk with short, steady steps."),
      cue("finish", "hand", "Hold the weights still. Don't let them swing."),
    ],
  },
};
