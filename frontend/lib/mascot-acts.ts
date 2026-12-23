import type { Face, HandShape, Vec3 } from "./mascot-model";

interface ArmPose {
  /** Wrist position in body space for the right arm; mirrored for the left. */
  at: Vec3;
  hand: HandShape;
}

/** What moves while an act plays. Offsets are added to the act's fixed pose. */
export interface Motion {
  left?: Vec3;
  right?: Vec3;
  /** Sideways tilt of the body and head, in radians. */
  lean?: number;
  nod?: number;
  /** Full turns around the vertical axis. */
  spin?: number;
  bounce?: number;
  /** Flattens the whole robot; 0.2 is 20% shorter. */
  squash?: number;
  /** Scales the mouth; 1 is its normal size. */
  mouthOpen?: number;
  /** Overrides the cursor, each axis from -1 to 1. */
  gaze?: [number, number];
}

export interface Act {
  seconds: number;
  face: Face;
  left: ArmPose;
  right: ArmPose;
  /** `t` is the number of seconds into the act. */
  motion?: (t: number) => Motion;
  isRest?: boolean;
}

const DOWN: ArmPose = { at: [0.7, 0.74, 0.1], hand: "fist" };
const HIP: ArmPose = { at: [0.56, 0.9, 0.2], hand: "fist" };

export const REST: Act = {
  seconds: 2.5,
  face: { eyes: ["open", "open"], mouth: "smile" },
  left: DOWN,
  right: DOWN,
  isRest: true,
};

export const REST_FACES: Face[] = [
  { eyes: ["open", "open"], mouth: "smile" },
  { eyes: ["open", "open"], mouth: "open", brows: [0.4, 0.4] },
  { eyes: ["happy", "happy"], mouth: "smile" },
  { eyes: ["open", "open"], mouth: "smirk", brows: [0, 0.9] },
];

const SNORE_SECONDS = 3.4;
/** Share of each snore spent breathing in. */
const INHALE = 0.55;

function snore(t: number): Motion {
  const p = (t % SNORE_SECONDS) / SNORE_SECONDS;
  const isInhaling = p < INHALE;
  const progress = isInhaling ? p / INHALE : 1 - (p - INHALE) / (1 - INHALE);
  const lungs = progress * progress * (3 - 2 * progress);
  const rattle = isInhaling ? Math.sin(t * 45) * lungs : 0;
  return {
    squash: lungs * -0.05 + rattle * 0.006,
    nod: 0.14 - lungs * 0.32,
    mouthOpen: 0.4 + lungs * 1.3 + rattle * 0.15,
  };
}

export const SLEEP: Act = {
  seconds: Infinity,
  face: { eyes: ["closed", "closed"], mouth: "oh" },
  left: DOWN,
  right: DOWN,
  motion: snore,
};

export const GREET: Act = {
  seconds: 3.5,
  face: { eyes: ["open", "open"], mouth: "open", brows: [0.6, 0.6] },
  left: HIP,
  right: { at: [0.98, 1.48, 0.28], hand: "open" },
  motion: (t) => ({ right: [Math.sin(t * 11) * 0.12, 0, 0], lean: Math.sin(t * 3) * 0.04 }),
};

/** Picked up and dangling. */
export const HELD: Act = {
  seconds: Infinity,
  face: { eyes: ["wide", "wide"], mouth: "oh", brows: [1, 1] },
  left: { at: [0.92, 1.62, 0.2], hand: "open" },
  right: { at: [0.92, 1.62, 0.2], hand: "open" },
  motion: (t) => ({
    left: [0, Math.sin(t * 16) * 0.08, 0],
    right: [0, Math.sin(t * 16 + 2) * 0.08, 0],
    lean: Math.sin(t * 6) * 0.1,
  }),
};

export const LANDED: Act = {
  seconds: 1.4,
  face: { eyes: ["closed", "closed"], mouth: "open", brows: [-0.6, -0.6] },
  left: { at: [0.9, 1.05, 0.2], hand: "open" },
  right: { at: [0.9, 1.05, 0.2], hand: "open" },
  motion: (t) => ({ squash: 0.22 * Math.exp(-t * 5) * Math.cos(t * 16), lean: Math.sin(t * 9) * 0.06 }),
};

/** Also the still pose shown under reduced motion. */
export const CHEEKY: Act = {
  seconds: 3,
  face: { eyes: ["sly", "open"], mouth: "smirk", brows: [-0.8, 1] },
  left: HIP,
  right: HIP,
  motion: (t) => ({ lean: 0.07 + Math.sin(t * 2.5) * 0.03 }),
};

/** Rubs its hands and checks nobody is watching. */
export const SCHEMING: Act = {
  seconds: 3.6,
  face: { eyes: ["open", "open"], mouth: "smirk", brows: [0, 1] },
  left: { at: [0.13, 1.08, 0.54], hand: "fist" },
  right: { at: [0.13, 1.08, 0.54], hand: "fist" },
  motion: (t) => ({
    left: [0, Math.sin(t * 10) * 0.05, 0],
    right: [0, Math.sin(t * 10) * -0.05, 0],
    gaze: [Math.sin(t * 2.6) * 0.7, -0.1],
    nod: 0.08,
  }),
};

/** A sudden idea. */
export const IDEA: Act = {
  seconds: 2.4,
  face: { eyes: ["wide", "wide"], mouth: "oh", brows: [1, 1] },
  left: HIP,
  right: { at: [0.94, 1.53, 0.32], hand: "point" },
  motion: (t) => ({ right: [0, Math.sin(t * 9) * 0.04, 0], bounce: t < 0.4 ? Math.sin((t / 0.4) * Math.PI) * 0.12 : 0 }),
};

/** Celebrates. */
export const DANCE: Act = {
  seconds: 4,
  face: { eyes: ["happy", "happy"], mouth: "open" },
  left: { at: [0.84, 1.3, 0.25], hand: "fist" },
  right: { at: [0.84, 1.3, 0.25], hand: "fist" },
  motion: (t) => {
    const beat = Math.sin(t * 7);
    return { left: [0, beat * 0.32, 0], right: [0, -beat * 0.32, 0], lean: beat * 0.11, bounce: Math.abs(beat) * 0.06 };
  },
};

function point(at: Vec3, gaze: [number, number]): Act {
  return {
    seconds: 3.5,
    face: { eyes: ["open", "open"], mouth: "open", brows: [0.6, 0.6] },
    left: HIP,
    right: { at, hand: "point" },
    // Small jabs towards the target.
    motion: (t) => ({ right: [Math.sin(t * 7) * 0.05, 0, 0], gaze, lean: -0.05 }),
  };
}

/** Pointing to the viewer's right; mirror them to point left. */
export const POINT_SIDE = point([1.08, 1.3, 0.25], [0.8, 0]);
export const POINT_UP = point([0.98, 1.56, 0.3], [0.7, 0.7]);
export const POINT_DOWN = point([0.94, 0.92, 0.3], [0.7, -0.7]);

/** One is picked at random between rests. */
export const ACTS: Act[] = [
  CHEEKY,
  {
    // Nyah nyah: wiggling hands by the ears, tongue out.
    seconds: 2.8,
    face: { eyes: ["happy", "happy"], mouth: "tongue", brows: [0.5, 0.5] },
    left: { at: [0.94, 1.66, 0.2], hand: "open" },
    right: { at: [0.94, 1.66, 0.2], hand: "open" },
    motion: (t) => ({
      left: [Math.sin(t * 14) * 0.07, 0, 0],
      right: [Math.sin(t * 14) * 0.07, 0, 0],
      lean: Math.sin(t * 7) * 0.09,
    }),
  },
  {
    // Tongue out with a wink.
    seconds: 2.4,
    face: { eyes: ["wide", "happy"], mouth: "tongue", brows: [1, -0.3] },
    left: HIP,
    right: DOWN,
    motion: () => ({ lean: -0.13 }),
  },
  SCHEMING,
  {
    // "Who, me?"
    seconds: 2.4,
    face: { eyes: ["open", "open"], mouth: "smirk", brows: [1, 1] },
    left: { at: [0.98, 1.24, 0.25], hand: "open" },
    right: { at: [0.98, 1.24, 0.25], hand: "open" },
    motion: (t) => {
      const lift = Math.min(1, t * 4) * 0.06;
      return { left: [0, lift, 0], right: [0, lift, 0], lean: 0.12, gaze: [0.7, 0.8] };
    },
  },
  IDEA,
  DANCE,
  {
    // Show-off spin.
    seconds: 1.8,
    face: { eyes: ["happy", "happy"], mouth: "open", brows: [0.5, 0.5] },
    left: { at: [0.95, 1.1, 0.1], hand: "open" },
    right: { at: [0.95, 1.1, 0.1], hand: "open" },
    motion: (t) => {
      const p = Math.min(1, t / 1.1);
      return { spin: p * p * (3 - 2 * p), bounce: Math.sin(p * Math.PI) * 0.12 };
    },
  },
  {
    // Giggles.
    seconds: 2.2,
    face: { eyes: ["happy", "happy"], mouth: "open" },
    left: { at: [0.3, 0.98, 0.46], hand: "open" },
    right: { at: [0.3, 0.98, 0.46], hand: "open" },
    motion: (t) => ({ bounce: Math.abs(Math.sin(t * 13)) * 0.035, nod: 0.16, lean: Math.sin(t * 4) * 0.04 }),
  },
  {
    // The victory sign, for a change.
    seconds: 2.2,
    face: { eyes: ["open", "happy"], mouth: "open", brows: [0.8, 0] },
    left: HIP,
    right: { at: [0.95, 1.46, 0.32], hand: "peace" },
    motion: () => ({ lean: 0.1 }),
  },
];

function flip<T>([left, right]: [T, T]): [T, T] {
  return [right, left];
}

/** The same act with left and right swapped, so repeats look less scripted. */
export function mirrored(act: Act): Act {
  const { face, motion } = act;
  return {
    ...act,
    face: { ...face, eyes: flip(face.eyes), brows: face.brows && flip(face.brows) },
    left: act.right,
    right: act.left,
    motion:
      motion &&
      ((t) => {
        const { left, right, lean, gaze, ...rest } = motion(t);
        return {
          ...rest,
          left: right,
          right: left,
          lean: lean && -lean,
          gaze: gaze && [-gaze[0], gaze[1]],
        };
      }),
  };
}
