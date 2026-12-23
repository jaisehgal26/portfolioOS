import * as THREE from "three";
import { ACTS, CHEEKY, GREET, HELD, LANDED, REST, REST_FACES, SLEEP, mirrored, type Act } from "./mascot-acts";
import { poseArm, showFace, showHand, type RobotRig, type Vec3 } from "./mascot-model";

export interface PerformerInput {
  /** Where to look, each axis from -1 to 1 (y up). */
  look: { x: number; y: number };
  isDozing: boolean;
  /** Being dragged, or still falling. */
  isHeld: boolean;
  isGreeting: boolean;
  /** Each new value makes the robot hop and start a fresh act. */
  hopCount: number;
  /** Played instead of random acts; each new one starts straight away with a hop. */
  script?: Act;
}

const HOP_SECONDS = 0.55;
const BLINK_EVERY_SECONDS = 4.2;
const BLINK_SECONDS = 0.13;

function pickRandom<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function createRest(): Act {
  return { ...REST, seconds: 1.5 + Math.random() * 2.5, face: pickRandom(REST_FACES) };
}

/** Plays rests and random acts one after another, and blends between them. */
export function createPerformer(robot: RobotRig, input: PerformerInput) {
  let act: Act = input.isDozing ? SLEEP : createRest();
  let lastPick: Act | undefined;
  let actTime = 0;
  let elapsed = 0;
  let hopTime = HOP_SECONDS;
  let seenHops = input.hopCount;
  let wasGreeting = false;
  let seenScript: Act | undefined;
  let sleep = input.isDozing ? 1 : 0;
  let lean = 0;
  let nod = 0;
  const look = { x: 0, y: 0 };
  const wrists = [new THREE.Vector3(...act.left.at), new THREE.Vector3(...act.right.at)];

  function play(next: Act) {
    act = next;
    actTime = 0;
    showHand(robot.arms[0], act.left.hand);
    showHand(robot.arms[1], act.right.hand);
  }

  function playRandom() {
    lastPick = pickRandom(ACTS.filter((candidate) => candidate !== lastPick));
    play(Math.random() < 0.5 ? lastPick : mirrored(lastPick));
  }

  function chooseAct({ isDozing, isHeld, isGreeting, hopCount, script }: PerformerInput) {
    const wasHopped = hopCount !== seenHops;
    const startsGreeting = isGreeting && !wasGreeting;
    seenHops = hopCount;
    wasGreeting = isGreeting;
    const startsScript = script !== seenScript;
    seenScript = script;

    if (isHeld) {
      if (act !== HELD) play(HELD);
    } else if (act === HELD) {
      play(LANDED);
    } else if (script && startsScript) {
      hopTime = 0;
      play(script);
    } else if (wasHopped) {
      hopTime = 0;
      playRandom();
    } else if (startsGreeting) {
      play(GREET);
    } else if (isDozing) {
      if (act !== SLEEP) play(SLEEP);
    } else if (act === SLEEP) {
      play(createRest());
    } else if (actTime > act.seconds) {
      if (!act.isRest) play(createRest());
      else if (script) play(script);
      else playRandom();
    }
  }

  function step(delta: number, next: PerformerInput) {
    elapsed += delta;
    actTime += delta;
    chooseAct(next);

    const motion = act.motion?.(actTime) ?? {};
    const ease = 1 - Math.exp(-delta * 9);
    const gaze = motion.gaze ?? [next.look.x, next.look.y];
    const awake = act === SLEEP ? 0 : 1;
    sleep += (1 - awake - sleep) * ease * 0.5;
    look.x += (gaze[0] * awake - look.x) * ease;
    look.y += (gaze[1] * awake - look.y) * ease;
    lean += ((motion.lean ?? 0) - lean) * ease;
    nod += ((motion.nod ?? 0) - nod) * ease;

    // Snoring brings its own breathing.
    const breath = awake ? Math.sin(elapsed * 2.2) : 0;
    robot.body.scale.set(1 - breath * 0.006, 1 + breath * 0.01, 1 + breath * 0.012);
    robot.body.rotation.set(0, look.x * 0.22, lean * 0.5);
    robot.head.rotation.set(
      nod + sleep * 0.3 - look.y * 0.22,
      look.x * 0.38,
      lean + sleep * 0.12 + breath * 0.015,
    );
    robot.antenna.rotation.z = Math.sin(elapsed * 2.6) * 0.07 * awake - lean * 0.8;

    // The fixed pose is eased; the wiggle on top is not, or fast moves would go limp.
    const fadeIn = Math.min(1, actTime * 4);
    [act.left, act.right].forEach((pose, i) => {
      wrists[i].lerp(new THREE.Vector3(...pose.at), ease);
      const wiggle: Vec3 = (i === 0 ? motion.left : motion.right) ?? [0, 0, 0];
      poseArm(robot.arms[i], wrists[i].clone().addScaledVector(new THREE.Vector3(...wiggle), fadeIn));
    });

    const isBlinking = elapsed % BLINK_EVERY_SECONDS > BLINK_EVERY_SECONDS - BLINK_SECONDS;
    showFace(robot, act.face, isBlinking);
    robot.mouths[act.face.mouth].scale.setScalar(motion.mouthOpen ?? 1);
    for (const eye of robot.eyes) eye.pupil.position.set(look.x * 0.045, look.y * 0.045, 0);

    hopTime = Math.min(HOP_SECONDS, hopTime + delta);
    const lift = Math.sin((hopTime / HOP_SECONDS) * Math.PI);
    robot.root.position.y = lift * 0.22 + (motion.bounce ?? 0);
    robot.root.rotation.y = (motion.spin ?? 0) * Math.PI * 2;
    const stretch = lift * 0.05 - (motion.squash ?? 0);
    robot.root.scale.set(1 - stretch * 0.7, 1 + stretch, 1 - stretch * 0.7);
  }

  /** One still frame, for reduced motion. */
  function holdStill() {
    seenScript = input.script;
    play(input.isDozing ? SLEEP : (input.script ?? CHEEKY));
    wrists[0].set(...act.left.at);
    wrists[1].set(...act.right.at);
    step(0, input);
  }

  play(act);
  return { play, step, holdStill };
}
