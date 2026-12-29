import type { EquipmentTier } from "./equipment";
import type { MealFocus } from "./programs";

export type WarmupCategory = "Joint Mobility" | "Movement Prep" | "Pulse Raiser" | "Activation";

export type WarmupItem = {
  id: string;
  name: string;
  category: WarmupCategory;
  target: string;
  seconds: number;
  cues: string[];
  why: string;
};

/**
 * Dedicated, Research-Backed Dynamic Warm-up Protocols
 * Built according to the RAMP framework (Raise, Activate, Mobilize, Potentiate)
 * and NSCA strength & conditioning standards.
 *
 * Distinct from resistance workout sets:
 * - Fluid, active movement (no stationary 60s passive holds).
 * - Focus on synovial fluid production, joint lubrication, and neuromuscular activation.
 * - Zero muscular or metabolic fatigue.
 */
const WARMUP_DATABASE: Record<string, WarmupItem> = {
  "arm-crosses": {
    id: "arm-crosses",
    name: "Arm Hugs & Dynamic Chest Openers",
    category: "Joint Mobility",
    target: "Shoulder Capsule & Pectorals",
    seconds: 30,
    cues: [
      "Stand tall with feet shoulder-width apart.",
      "Swing arms out wide, then cross them across your chest in a hugging motion.",
      "Alternate which arm crosses on top with each swing, keeping movement fluid.",
    ],
    why: "Increases blood flow to the shoulder capsule and dynamically elongates the pectoral fascia without neural inhibition.",
  },
  "tspine-rotations": {
    id: "tspine-rotations",
    name: "Quadruped Thoracic Rotations",
    category: "Joint Mobility",
    target: "Thoracic Spine & Ribcage",
    seconds: 30,
    cues: [
      "Start on all fours with hands under shoulders and knees under hips.",
      "Place one hand lightly behind your head.",
      "Rotate that elbow down toward your opposite wrist, then flare it open toward the ceiling.",
      "Follow your elbow with your eyes; switch sides halfway.",
    ],
    why: "Mobilizes the thoracic spine so the scapulae can retract and depress safely under heavy pressing and pulling.",
  },
  "wall-slides": {
    id: "wall-slides",
    name: "Scapular Wall Slides (Y-T-W)",
    category: "Activation",
    target: "Serratus Anterior & Lower Traps",
    seconds: 30,
    cues: [
      "Stand with your back, head, and elbows against a wall or upright.",
      "Slide your forearms up into a 'Y' shape while keeping contact with the surface.",
      "Pull your shoulder blades down and back as you return to the starting 'W' position.",
    ],
    why: "Activates upward rotators of the scapula and lower trapezius to prevent shoulder impingement.",
  },
  "wrist-rolls": {
    id: "wrist-rolls",
    name: "Wrist Rolls & Forearm Articulation",
    category: "Joint Mobility",
    target: "Wrists & Forearm Tendons",
    seconds: 30,
    cues: [
      "Interlace your fingers in front of your chest.",
      "Roll your wrists in smooth circular waves in one direction for 15s, then reverse.",
      "Open and close your fists rapidly for the final 10s.",
    ],
    why: "Lubricates the carpal joints and prepares wrist flexors/extensors for bar loading.",
  },
  "90-90-hips": {
    id: "90-90-hips",
    name: "Hip 90/90 Rotation Flow",
    category: "Joint Mobility",
    target: "Hip Capsule (Internal & External)",
    seconds: 40,
    cues: [
      "Sit on the floor with both knees bent at 90-degree angles.",
      "Keep your torso tall and smoothly transition knees from left to right.",
      "Try to initiate the movement from the hips without pressing hard with hands.",
    ],
    why: "Restores both internal and external rotational capacity to the hip joint, essential for squat depth and knee alignment.",
  },
  "worlds-greatest": {
    id: "worlds-greatest",
    name: "World's Greatest Stretch & Reach",
    category: "Movement Prep",
    target: "Hip Flexors, Ankles & Thoracic",
    seconds: 45,
    cues: [
      "Step forward into a long runner's lunge with both hands inside front foot.",
      "Drop your inside elbow toward your ankle, then rotate and reach that arm to the ceiling.",
      "Shift your weight back briefly to lengthen the front hamstring, then switch legs.",
    ],
    why: "The gold standard full-kinetic chain mobility drill: opens hip flexors, groin, thoracic spine, and ankles simultaneously.",
  },
  "leg-swings": {
    id: "leg-swings",
    name: "Dynamic Leg Swings (Front & Lateral)",
    category: "Joint Mobility",
    target: "Hamstrings, Hip Flexors & Adductors",
    seconds: 30,
    cues: [
      "Hold a wall or steady post for support.",
      "Swing one leg forward and backward in a relaxed pendulum arc (15s).",
      "Face the wall and swing leg side-to-side across your body (15s). Switch legs.",
    ],
    why: "Dynamically stretches the hamstrings and hip flexors through reciprocal inhibition, increasing active hip range.",
  },
  "deep-squat-pry": {
    id: "deep-squat-pry",
    name: "Deep Squat Pry & Ankle Rocker",
    category: "Joint Mobility",
    target: "Ankles, Adductors & Pelvis",
    seconds: 40,
    cues: [
      "Drop into your deepest comfortable bodyweight squat position.",
      "Place your elbows inside your knees and gently push outward.",
      "Shift your weight slightly from left ankle to right ankle, keeping heels down.",
    ],
    why: "Restores talocrural ankle dorsiflexion and adductor compliance needed for upright squat mechanics.",
  },
  "cat-cow-flow": {
    id: "cat-cow-flow",
    name: "Segmental Cat-Cow Spinal Wave",
    category: "Joint Mobility",
    target: "Entire Spinal Column & Core",
    seconds: 30,
    cues: [
      "On hands and knees. Inhale as you drop your belly and pull your chest through (Cow).",
      "Exhale as you press the floor away, tucking your chin and tailbone (Cat).",
      "Move vertebra by vertebra in a slow, wave-like cadence.",
    ],
    why: "Mobilizes the 24 articulating vertebrae of the spine and increases cerebrospinal fluid circulation.",
  },
  "shoulder-dislocates": {
    id: "shoulder-dislocates",
    name: "Overhead Arm Sweeps & Pass-Throughs",
    category: "Joint Mobility",
    target: "Rotator Cuff & Lats",
    seconds: 30,
    cues: [
      "Hold arms wide (or hold a light towel/band if available).",
      "Sweep your arms in a wide overhead arc from front to back without bending elbows.",
      "Keep your ribcage down and avoid arching your lower back.",
    ],
    why: "Restores full overhead glenohumeral clearance and dynamic lat elasticity before vertical and horizontal pulling.",
  },
  "dead-hang-shrug": {
    id: "dead-hang-shrug",
    name: "Passive to Active Scapular Hang",
    category: "Activation",
    target: "Lats, Rhomboids & Spinal Decompression",
    seconds: 30,
    cues: [
      "Hang from a bar or sturdy overhead support.",
      "Hang passively for 3 seconds to decompress your spine.",
      "Draw your shoulder blades down and back into an 'active hang' for 2 seconds. Repeat smoothly.",
    ],
    why: "Decompresses the intervertebral discs and primes the scapular depressors for chin-ups and heavy pulling.",
  },
  "windmills": {
    id: "windmills",
    name: "Side-Lying Thoracic Windmills",
    category: "Joint Mobility",
    target: "Thoracic Spine & Anterior Shoulder",
    seconds: 40,
    cues: [
      "Lie on your side with knees bent at 90 degrees stacked together.",
      "Sweep your top arm in a large circle overhead and around your body across the floor.",
      "Keep your knees pinned to the floor so the rotation comes entirely from your mid-back.",
    ],
    why: "Isolates thoracic rotation from lumbar rotation, unlocking rotational freedom without stressing the lower back.",
  },
  "glute-bridge-activation": {
    id: "glute-bridge-activation",
    name: "Bodyweight Glute Bridge & Squeeze",
    category: "Activation",
    target: "Gluteus Maximus & Hamstring Origin",
    seconds: 30,
    cues: [
      "Lie on your back with knees bent and feet flat, hip-width apart.",
      "Drive through your heels to lift hips until thighs and torso align.",
      "Squeeze glutes hard for 2 seconds at the top, avoiding arching your lower back.",
    ],
    why: "Counters reciprocal inhibition from sitting, waking up gluteus maximus motor units before leg day.",
  },
};

/**
 * Dedicated Protocol Mapping by Training Split Focus:
 */
const SPLIT_PROTOCOLS: Record<MealFocus, string[]> = {
  push: [
    "arm-crosses",
    "tspine-rotations",
    "wall-slides",
    "wrist-rolls",
  ],
  legs: [
    "90-90-hips",
    "worlds-greatest",
    "leg-swings",
    "deep-squat-pry",
    "glute-bridge-activation",
  ],
  pull: [
    "cat-cow-flow",
    "tspine-rotations",
    "shoulder-dislocates",
    "dead-hang-shrug",
  ],
  core: [
    "cat-cow-flow",
    "windmills",
    "90-90-hips",
    "tspine-rotations",
  ],
  full: [
    "arm-crosses",
    "90-90-hips",
    "worlds-greatest",
    "cat-cow-flow",
    "deep-squat-pry",
  ],
  rest: [
    "cat-cow-flow",
    "windmills",
    "90-90-hips",
  ],
};

const NEEDS_BAR = new Set(["dead-hang-shrug"]);

export function getWarmupProtocol(
  focus: MealFocus,
  tier: EquipmentTier = "home",
): WarmupItem[] {
  const keys = SPLIT_PROTOCOLS[focus] ?? SPLIT_PROTOCOLS.full;
  return keys
    .filter((k) => tier === "home" || !NEEDS_BAR.has(k))
    .map((k) => WARMUP_DATABASE[k])
    .filter((item): item is WarmupItem => item != null);
}

// Alias for backward compatibility
export type WarmupExercise = WarmupItem;
export const getWarmupForFocus = getWarmupProtocol;
