import type { Pose } from "./rig";
import { cue, type Diagram } from "./types";

const FEET = [[70, 152], [90, 152]] as const;
const SIDE_FEET = [[78, 152], [82, 152]] as const;
const FRONT_DOWN: Pose = { view: "front", hip: [80, 85.2], hands: [[57, 87], [103, 87]], feet: FEET };
const SIDE_DOWN: Pose = { view: "side", hip: [80, 85.2], hands: [[84, 88], [84, 88]], feet: SIDE_FEET };
const BENT: Pose = {
  view: "side", hip: [54, 92], lean: 68, headLean: 60, hands: [[94, 120], [94, 120]], feet: [[72, 152], [76, 152]],
};
const BENT_FRONT: Pose = {
  view: "front", hip: [80, 90], hinged: true, kneeOut: [0.4, 0.4], hands: [[68, 110], [92, 110]], feet: FEET,
};
// Lying on the floor, head to the left
const FLOOR_LYING = {
  view: "side", hip: [80, 147], lean: -90, headLean: -90, feet: [[114, 152], [117, 152]], knees: [-1, -1],
} as const;

const each = (angle: number | "end") => ({ hold: "each", angle }) as const;
const both = (angle: number | "end") => ({ hold: "both", angle }) as const;
const near = (angle: number | "end") => ({ hold: "near", angle }) as const;

export const UPPER_DIAGRAMS: Record<string, Diagram> = {
  "dumbbell-floor-press": {
    start: { ...FLOOR_LYING, hands: [[59, 129], [59, 129]], elbows: [1, 1] },
    finish: { ...FLOOR_LYING, hands: [[39, 103], [39, 103]], elbows: [-1, -1] },
    grip: each("end"),
    labels: ["Bottom", "Top"],
    cues: [
      cue("start", "elbow", "Lower until your upper arms touch the floor, then pause."),
      cue("start", "foot", "Bend your knees and keep your feet flat."),
      cue("finish", "hand", "Press up until your arms are straight over your chest."),
    ],
  },
  "standing-dumbbell-press": {
    start: { view: "front", hip: [80, 85.2], hands: [[53, 38], [107, 38]], feet: FEET, elbows: [-1, 1] },
    finish: { view: "front", hip: [80, 85.2], hands: [[62, 1], [98, 1]], feet: FEET, elbows: [1, -1] },
    grip: each(0),
    cues: [
      cue("start", "hand", "Start with the weights at shoulder height."),
      cue("start", "hip", "Squeeze your glutes so your back doesn't arch."),
      cue("finish", "hand", "Press up until your arms are straight."),
    ],
  },
  "arnold-press": {
    start: { ...SIDE_DOWN, hands: [[100, 37], [100, 37]] },
    finish: { ...SIDE_DOWN, hands: [[82, 0], [82, 0]] },
    grip: each("end"),
    curve: 6,
    cues: [
      cue("start", "hand", "Start at chin height with your palms facing you."),
      cue("start", "elbow", "Open your elbows out to the sides as you begin to press."),
      cue("finish", "hand", "Finish overhead with your palms facing forward."),
    ],
  },
  "lateral-raise": {
    start: FRONT_DOWN,
    finish: { view: "front", hip: [80, 85.2], hands: [[24, 46], [136, 46]], feet: FEET, elbows: [-1, 1] },
    grip: each("end"),
    curve: -14,
    cues: [
      cue("start", "elbow", "Keep a small bend in your elbows."),
      cue("finish", "hand", "Raise to shoulder height and no higher."),
      cue("finish", "shoulder", "Keep your shoulders down, away from your ears."),
    ],
  },
  "front-raise": {
    start: { ...SIDE_DOWN, hands: [[90, 87], [90, 87]] },
    finish: { ...SIDE_DOWN, hands: [[124, 46], [124, 46]], elbows: [1, 1] },
    grip: each("end"),
    curve: 14,
    cues: [
      cue("start", "hand", "Start with the weights in front of your thighs."),
      cue("finish", "hand", "Raise to shoulder height with soft elbows."),
      cue("finish", "back", "Stand still. Don't lean back to help."),
    ],
  },
  "dumbbell-shrug": {
    start: { ...FRONT_DOWN, hands: [[57, 88], [103, 88]] },
    finish: { ...FRONT_DOWN, shrug: 8, hands: [[57, 80], [103, 80]] },
    grip: each("end"),
    cues: [
      cue("start", "hand", "Let your arms hang long by your sides."),
      cue("finish", "shoulder", "Lift your shoulders straight up towards your ears."),
      cue("finish", "elbow", "Keep your arms straight and don't roll your shoulders."),
    ],
  },
  "dumbbell-side-bend": {
    start: { view: "front", hip: [80, 85.2], hands: [[57, 87], [90, 36]], feet: FEET, elbows: [1, 1] },
    finish: { view: "front", hip: [82, 85.2], lean: -20, hands: [[42, 91], [76, 38]], feet: FEET, elbows: [1, 1] },
    grip: near("end"),
    cues: [
      cue("start", "hand", "Hold one dumbbell and put the other hand behind your head."),
      cue("finish", "hand", "Slide the weight down the side of your leg."),
      cue("finish", "hip", "Keep your hips still and bend only to the side."),
    ],
  },
  "bicep-curl": {
    start: { ...SIDE_DOWN, hands: [[88, 88], [88, 88]] },
    finish: { ...SIDE_DOWN, hands: [[98, 52], [98, 52]], elbows: [1, 1] },
    grip: each("end"),
    curve: 16,
    cues: [
      cue("start", "hand", "Start with straight arms and your palms facing forward."),
      cue("finish", "elbow", "Keep your elbows by your ribs."),
      cue("finish", "hand", "Curl up, then take 2 seconds to lower."),
    ],
  },
  "hammer-curl": {
    start: { ...SIDE_DOWN, hands: [[88, 88], [88, 88]] },
    finish: { ...SIDE_DOWN, hands: [[98, 52], [98, 52]], elbows: [1, 1] },
    grip: each(0),
    finishGrip: each(-70),
    curve: 16,
    cues: [
      cue("start", "hand", "Hold the weights with your palms facing each other."),
      cue("finish", "elbow", "Keep your elbows by your ribs."),
      cue("finish", "hand", "Keep your thumbs on top all the way up."),
    ],
  },
  "concentration-curl": {
    start: {
      view: "side", hip: [54, 118], lean: 42, headLean: 48, hands: [[96, 129], [80, 116]], feet: [[86, 152], [92, 152]],
    },
    finish: {
      view: "side", hip: [54, 118], lean: 42, headLean: 48, hands: [[100, 90], [80, 116]], feet: [[86, 152], [92, 152]],
      elbows: [1, 1],
    },
    grip: near("end"),
    curve: 14,
    prop: { kind: "chair", at: [52, 125] },
    cues: [
      cue("start", "hip", "Sit on a chair with your feet wide."),
      cue("finish", "elbow", "Brace your elbow against your inner thigh."),
      cue("finish", "hand", "Curl to your shoulder without swinging."),
    ],
  },
  "wrist-extension": {
    start: { view: "side", hip: [54, 118], lean: 30, headLean: 36, hands: [[95, 110], [95, 110]], palm: [6, 9], feet: [[88, 152], [92, 152]] },
    finish: { view: "side", hip: [54, 118], lean: 30, headLean: 36, hands: [[95, 110], [95, 110]], palm: [9, -6], feet: [[88, 152], [92, 152]] },
    grip: each("end"),
    prop: { kind: "chair", at: [52, 125] },
    cues: [
      cue("start", "elbow", "Sit and rest your forearms on your thighs, palms down."),
      cue("start", "hand", "Let your wrists drop over your knees."),
      cue("finish", "hand", "Lift only the back of your hands."),
    ],
  },
  "dumbbell-overhead-tricep-extension": {
    start: { view: "side", hip: [80, 85.2], hands: [[62, 22], [62, 22]], feet: SIDE_FEET, elbows: [1, 1] },
    finish: { view: "side", hip: [80, 85.2], hands: [[80, 0], [80, 0]], feet: SIDE_FEET, elbows: [1, 1] },
    grip: both(90),
    curve: -8,
    cues: [
      cue("start", "elbow", "Point your elbows up and lower the weight behind your head."),
      cue("start", "back", "Keep your ribs down so your back doesn't arch."),
      cue("finish", "hand", "Straighten your arms fully overhead."),
    ],
  },
  "single-arm-dumbbell-tricep-extension": {
    start: { view: "side", hip: [80, 85.2], hands: [[62, 22], [92, 80]], feet: SIDE_FEET, elbows: [1, 1] },
    finish: { view: "side", hip: [80, 85.2], hands: [[80, 0], [92, 80]], feet: SIDE_FEET, elbows: [1, 1] },
    grip: near(90),
    curve: -8,
    cues: [
      cue("start", "elbow", "Point one elbow up and lower the weight behind your head."),
      cue("start", "hip", "Rest your free hand on your hip."),
      cue("finish", "hand", "Straighten your arm, keeping the elbow still."),
    ],
  },
  "dumbbell-skull-crusher": {
    start: { ...FLOOR_LYING, hands: [[38, 103], [38, 103]], elbows: [-1, -1] },
    finish: { ...FLOOR_LYING, hands: [[19, 128], [19, 128]], elbows: [1, 1] },
    grip: each("end"),
    curve: -10,
    labels: ["Top", "Bottom"],
    cues: [
      cue("start", "hand", "Lie on the floor with your arms straight over your chest."),
      cue("finish", "elbow", "Keep your elbows still and pointing up."),
      cue("finish", "hand", "Lower the weights beside your head, not onto it."),
    ],
  },
  "single-dumbbell-skullcrusher": {
    start: { ...FLOOR_LYING, hands: [[38, 103], [38, 103]], elbows: [-1, -1] },
    finish: { ...FLOOR_LYING, hands: [[15, 126], [15, 126]], elbows: [1, 1] },
    grip: both(90),
    finishGrip: both(20),
    curve: -10,
    labels: ["Top", "Bottom"],
    cues: [
      cue("start", "hand", "Hold one dumbbell firmly with both hands."),
      cue("finish", "elbow", "Bend only at the elbows."),
      cue("finish", "hand", "Lower it slowly just past the top of your head."),
    ],
  },
  "one-arm-dumbbell-row": {
    start: {
      view: "side", hip: [54, 98], lean: 72, headLean: 64, hands: [[96, 128], [80, 116]], feet: [[34, 152], [88, 152]],
    },
    finish: {
      view: "side", hip: [54, 98], lean: 72, headLean: 64, hands: [[74, 100], [80, 116]], feet: [[34, 152], [88, 152]],
    },
    grip: near(0),
    curve: 6,
    cues: [
      cue("start", "foot", "Step one foot back and lean your free hand on your front thigh."),
      cue("start", "back", "Keep your back flat and level."),
      cue("finish", "elbow", "Pull your elbow back towards your hip."),
    ],
  },
  "dumbbell-bent-over-row": {
    start: BENT,
    finish: { ...BENT, hands: [[78, 94], [78, 94]], elbows: [1, 1] },
    grip: each(0),
    curve: 6,
    cues: [
      cue("start", "back", "Hinge forward with a flat back and soft knees."),
      cue("finish", "elbow", "Pull your elbows back past your ribs."),
      cue("finish", "hand", "Bring the weights to your waist, then lower slowly."),
    ],
  },
  "tricep-kickback": {
    start: { ...BENT, hands: [[73, 100], [73, 100]], elbows: [1, 1] },
    finish: { ...BENT, hands: [[50, 70], [50, 70]], elbows: [1, 1] },
    grip: each("end"),
    curve: 10,
    cues: [
      cue("start", "back", "Hinge forward and hold your back flat."),
      cue("start", "elbow", "Pin your elbows high by your sides."),
      cue("finish", "hand", "Straighten your arms behind you and squeeze."),
    ],
  },
  "rear-delt-fly": {
    start: BENT_FRONT,
    finish: { ...BENT_FRONT, hands: [[27, 60], [133, 60]], elbows: [-1, 1] },
    grip: each("end"),
    curve: -12,
    cues: [
      cue("start", "back", "Hinge forward from the hips. This view is from the front."),
      cue("start", "hand", "Let the weights hang under your chest."),
      cue("finish", "elbow", "Open your arms wide, leading with your elbows."),
    ],
  },
  "bent-over-rear-delt-raise": {
    start: BENT_FRONT,
    finish: { ...BENT_FRONT, hands: [[30, 70], [130, 70]], elbows: [-1, 1] },
    grip: each("end"),
    curve: -12,
    cues: [
      cue("start", "back", "Hinge forward with a flat back. This view is from the front."),
      cue("finish", "elbow", "Keep a small bend in your elbows."),
      cue("finish", "shoulder", "Squeeze your shoulder blades, then lower slowly."),
    ],
  },
  "weighted-russian-twist": {
    start: {
      view: "side", hip: [62, 146], lean: -28, headLean: -14, hands: [[82, 112], [82, 112]], feet: [[106, 152], [109, 152]],
    },
    finish: {
      view: "side", hip: [62, 146], lean: -28, headLean: -14, hands: [[60, 140], [60, 140]], feet: [[106, 152], [109, 152]],
    },
    grip: both("end"),
    finishGrip: both(0),
    curve: 6,
    labels: ["Middle", "Each side"],
    cues: [
      cue("start", "back", "Sit and lean back a little with a long spine."),
      cue("finish", "shoulder", "Turn your ribs and shoulders, not only your arms."),
      cue("finish", "hand", "Touch the weight beside your hip, then switch sides."),
    ],
  },
};
