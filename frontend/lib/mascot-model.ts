import * as THREE from "three";

/**
 * The mascot: a soft, clay-style robot built from simple shapes, so there is no
 * model file to download. It wears the JaiOS logo on its chest.
 * Units are arbitrary; feet stand at y = 0 and the antenna tops out near y = 3.2.
 */

const COLORS = {
  cream: 0xfbeee0,
  screen: 0x1f1b18,
  tongue: 0xf08a7c,
  mouth: 0x96302c,
  blush: 0xc9604f,
  hatRed: 0xc4161c,
  hatFluff: 0xffffff,
};

export type Vec3 = [number, number, number];

export type EyeShape = "open" | "wide" | "sly" | "happy" | "closed";
export type MouthShape = "smile" | "open" | "smirk" | "tongue" | "oh";
export type HandShape = "open" | "fist" | "peace" | "point";

/** Pairs are [left, right] as seen by the viewer. */
export interface Face {
  eyes: [EyeShape, EyeShape];
  mouth: MouthShape;
  /** How far each brow is raised, from -1 to 1. */
  brows?: [number, number];
}

interface Eye {
  open: THREE.Group;
  happy: THREE.Group;
  closed: THREE.Group;
  pupil: THREE.Group;
  brow: THREE.Group;
}

export interface Arm {
  side: number;
  upper: THREE.Group;
  forearm: THREE.Group;
  hands: Record<HandShape, THREE.Group>;
}

export interface RobotRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  antenna: THREE.Group;
  /** [left, right] as seen by the viewer. */
  arms: [Arm, Arm];
  eyes: [Eye, Eye];
  mouths: Record<MouthShape, THREE.Object3D>;
  /** Shared by every part that follows the OS accent colour. */
  accent: THREE.MeshStandardMaterial;
}

function clay(color: number, roughness = 0.5) {
  return new THREE.MeshStandardMaterial({ color, roughness });
}

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const result = new THREE.Mesh(geometry, material);
  result.castShadow = true;
  result.receiveShadow = true;
  return result;
}

function ellipsoid(material: THREE.Material, center: Vec3, radii: Vec3) {
  const result = mesh(new THREE.SphereGeometry(1, 24, 16), material);
  result.position.set(...center);
  result.scale.set(...radii);
  return result;
}

/** A pillowy box: a sphere pushed towards a cube. Higher `squareness` means flatter sides. */
function softBox(material: THREE.Material, center: Vec3, radii: Vec3, squareness = 4) {
  const geometry = new THREE.SphereGeometry(1, 48, 32);
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const point = new THREE.Vector3();
  const slope = (value: number, radius: number) =>
    (Math.sign(value) * Math.abs(value) ** (squareness - 1)) / radius;

  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    const size =
      (Math.abs(point.x) ** squareness + Math.abs(point.y) ** squareness + Math.abs(point.z) ** squareness) **
      (1 / squareness);
    point.divideScalar(size);
    position.setXYZ(i, point.x * radii[0], point.y * radii[1], point.z * radii[2]);
    point.set(slope(point.x, radii[0]), slope(point.y, radii[1]), slope(point.z, radii[2])).normalize();
    normal.setXYZ(i, point.x, point.y, point.z);
  }

  const result = mesh(geometry, material);
  result.position.set(...center);
  return result;
}

/** A rounded diamond: the eyes and the antenna tip. */
function diamond(material: THREE.Material, center: Vec3, radius: number, depth: number) {
  const result = softBox(material, center, [radius, radius, depth], 4);
  result.rotation.z = Math.PI / 4;
  return result;
}

/** A rounded limb between two points. */
function limb(material: THREE.Material, from: Vec3, to: Vec3, radius: number) {
  const start = new THREE.Vector3(...from);
  const direction = new THREE.Vector3(...to).sub(start);
  const result = mesh(new THREE.CapsuleGeometry(radius, direction.length(), 6, 16), material);
  result.position.copy(start).addScaledVector(direction, 0.5);
  result.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return result;
}

/** The JaiOS logo, a browser window with a prompt, as a chest badge. */
function createLogo(cream: THREE.Material, accent: THREE.Material) {
  const logo = new THREE.Group();
  logo.position.set(0, 1.04, 0.37);
  logo.add(
    softBox(clay(COLORS.screen, 0.4), [0, 0, 0], [0.22, 0.2, 0.06], 5),
    softBox(cream, [0, 0.13, 0.03], [0.2, 0.05, 0.045], 5),
    limb(cream, [-0.11, 0.035, 0.065], [-0.045, -0.03, 0.065], 0.02),
    limb(cream, [-0.045, -0.03, 0.065], [-0.11, -0.095, 0.065], 0.02),
    limb(accent, [0.02, -0.095, 0.065], [0.11, -0.095, 0.065], 0.02),
  );
  return logo;
}

const SCREEN_CENTER_Z = 0.16;
const SCREEN_RADII: Vec3 = [0.67, 0.49, 0.53];

/** Depth of the face screen's surface, in head space. */
function screenDepth(x: number, y: number) {
  const [rx, ry, rz] = SCREEN_RADII;
  return SCREEN_CENTER_Z + rz * Math.max(0, 1 - Math.abs(x / rx) ** 4 - Math.abs(y / ry) ** 4) ** 0.25;
}

/** A round-ended line arching across the screen; a negative `rise` makes it sag. */
function screenArc(material: THREE.Material, x: number, y: number, halfWidth: number, rise: number, radius: number) {
  const points = [-1, -0.5, 0, 0.5, 1].map((u) => {
    const px = x + u * halfWidth;
    const py = y + rise * (1 - u * u);
    return new THREE.Vector3(px, py, screenDepth(px, py) + 0.005);
  });
  const group = new THREE.Group();
  group.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 16, radius, 8), material));
  // TubeGeometry leaves its ends open.
  for (const end of [points[0], points[points.length - 1]]) {
    group.add(ellipsoid(material, [end.x, end.y, end.z], [radius, radius, radius]));
  }
  return group;
}

/** A patch that hugs the screen between two curves; `u` runs from -1 to 1 across it. */
function screenPatch(
  material: THREE.Material,
  halfWidth: number,
  top: (u: number) => number,
  bottom: (u: number) => number,
  lift: number,
) {
  const geometry = new THREE.PlaneGeometry(1, 1, 32, 8);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) * 2;
    const x = u * halfWidth;
    const y = THREE.MathUtils.lerp(bottom(u), top(u), position.getY(i) + 0.5);
    position.setXYZ(i, x, y, screenDepth(x, y) + lift);
  }
  geometry.computeVertexNormals();
  return mesh(geometry, material);
}

const EYE_Y = 0.02;
const BROW_Y = 0.315;

function createMouths(): Record<MouthShape, THREE.Object3D> {
  const tongue = clay(COLORS.tongue, 0.6);
  const inside = clay(COLORS.mouth, 0.7);
  const round = (u: number) => Math.sqrt(1 - u * u);
  const smileTop = (u: number) => -0.16 + 0.05 * u * u;

  const open = new THREE.Group();
  open.add(
    screenPatch(inside, 0.19, smileTop, (u) => smileTop(u) - 0.19 * round(u), 0.006),
    screenPatch(tongue, 0.115, (u) => -0.295 + 0.065 * round(u), (u) => -0.295 - 0.035 * round(u), 0.012),
  );

  const smirk = screenArc(tongue, 0.05, -0.2, 0.14, -0.045, 0.02);
  smirk.rotation.z = 0.16;

  const cheeky = new THREE.Group();
  cheeky.add(
    screenArc(tongue, 0, -0.16, 0.17, -0.055, 0.02),
    screenPatch(tongue, 0.08, () => -0.205, (u) => -0.27 - 0.09 * round(u), 0.022),
    screenPatch(inside, 0.007, () => -0.22, () => -0.3, 0.028),
  );

  // Pivots at its own centre so it can grow and shrink.
  const oh = new THREE.Group();
  oh.position.set(0, -0.23, screenDepth(0, 0.23));
  oh.add(ellipsoid(inside, [0, 0, 0], [0.075, 0.09, 0.02]));
  const smile = screenArc(tongue, 0, -0.18, 0.13, -0.055, 0.02);

  return { smile, open, smirk, oh, tongue: cheeky };
}

/** The floppy red part of the Santa hat: a cone bent along a curve so its tip hangs to one side. */
function createHatCone(material: THREE.Material, tip: Vec3) {
  const spine = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 0.5, 0),
    new THREE.Vector3(...tip),
  );
  const geometry = new THREE.ConeGeometry(0.43, 1, 32, 20, true);
  geometry.rotateY(Math.PI); // Hides the seam at the back.
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const along = THREE.MathUtils.clamp(position.getY(i) + 0.5, 0, 1);
    const center = spine.getPoint(along);
    const tangent = spine.getTangent(along);
    const across = position.getX(i);
    position.setXYZ(i, center.x + across * tangent.y, center.y - across * tangent.x, position.getZ(i));
  }
  geometry.computeVertexNormals();
  return mesh(geometry, material);
}

/** The brim sits still on the head; the top goes where the antenna was, so it sways. */
function createSantaHat() {
  const fluff = clay(COLORS.hatFluff, 0.95);
  const tip: Vec3 = [0.66, 0.1, 0];

  const brim = mesh(new THREE.TorusGeometry(0.43, 0.1, 16, 40), fluff);
  brim.position.y = 0.64;
  brim.rotation.x = Math.PI / 2;

  const top = new THREE.Group();
  top.add(createHatCone(clay(COLORS.hatRed, 0.8), tip), ellipsoid(fluff, tip, [0.12, 0.12, 0.12]));
  return { brim, top };
}

function createHead(accent: THREE.Material, cream: THREE.Material, hasSantaHat: boolean) {
  const head = new THREE.Group();
  const screen = clay(COLORS.screen, 0.22);
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const pupilMaterial = clay(0x16110f, 0.15);
  const glint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blush = clay(COLORS.blush, 0.8);

  head.add(
    softBox(accent, [0, 0, 0], [0.82, 0.65, 0.61]),
    softBox(screen, [0, 0, SCREEN_CENTER_Z], SCREEN_RADII),
  );

  const eyes = [-1, 1].map((side): Eye => {
    const open = new THREE.Group();
    open.position.set(side * 0.28, EYE_Y, screenDepth(0.28, EYE_Y));
    open.add(diamond(eyeWhite, [0, 0, 0], 0.17, 0.05));
    const pupil = new THREE.Group();
    pupil.add(
      diamond(pupilMaterial, [0, 0, 0.04], 0.1, 0.03),
      ellipsoid(glint, [0.035, 0.045, 0.07], [0.028, 0.03, 0.01]),
    );
    open.add(pupil);

    const happy = screenArc(cream, side * 0.28, EYE_Y - 0.04, 0.13, 0.12, 0.028);
    const closed = screenArc(cream, side * 0.28, EYE_Y + 0.02, 0.13, -0.08, 0.024);
    // Pivots at its own centre so it can tilt.
    const brow = new THREE.Group();
    brow.position.set(side * 0.28, BROW_Y, 0);
    const browLine = screenArc(cream, side * 0.28, BROW_Y, 0.1, 0.02, 0.02);
    browLine.position.set(side * -0.28, -BROW_Y, 0.01);
    brow.add(browLine);

    head.add(
      open,
      happy,
      closed,
      brow,
      ellipsoid(blush, [side * 0.46, -0.16, screenDepth(0.46, 0.16)], [0.075, 0.045, 0.012]),
      // Ear cups.
      ellipsoid(cream, [side * 0.84, 0, 0], [0.12, 0.25, 0.25]),
      ellipsoid(accent, [side * 0.93, 0, 0], [0.08, 0.14, 0.14]),
    );
    return { open, happy, closed, pupil, brow };
  }) as [Eye, Eye];

  const mouths = createMouths();
  head.add(...Object.values(mouths));

  const antenna = new THREE.Group();
  antenna.position.set(0, 0.62, 0);
  if (hasSantaHat) {
    const hat = createSantaHat();
    head.add(hat.brim);
    antenna.add(hat.top);
  } else {
    antenna.add(
      ellipsoid(cream, [0, 0.02, 0], [0.15, 0.06, 0.15]),
      limb(cream, [0, 0.02, 0], [0, 0.22, 0], 0.032),
      diamond(accent, [0, 0.3, 0], 0.085, 0.07),
    );
  }

  head.add(antenna);
  return { head, antenna, eyes, mouths };
}

const SHOULDER: Vec3 = [0.46, 1.27, 0];
const UPPER_LENGTH = 0.3;
const FOREARM_LENGTH = 0.36;

/** Every hand points along +y from the wrist, palm towards +z. */
function createHands(side: number, cream: THREE.Material): Record<HandShape, THREE.Group> {
  const finger = (x: number, spread: number) => limb(cream, [x, 0.2, 0], [x + spread, 0.38, 0.01], 0.05);
  const thumb = limb(cream, [side * -0.1, 0.09, 0.03], [side * -0.19, 0.18, 0.05], 0.045);
  const foldedThumb = limb(cream, [side * -0.11, 0.09, 0.05], [side * -0.02, 0.08, 0.11], 0.042);
  const knuckle = (x: number) => ellipsoid(cream, [x, 0.15, 0.08], [0.052, 0.065, 0.05]);

  const parts: Record<HandShape, THREE.Object3D[]> = {
    open: [finger(-0.085, -0.045), finger(0, 0), finger(0.085, 0.045), thumb],
    fist: [knuckle(-0.075), knuckle(0), knuckle(0.075), foldedThumb],
    peace: [finger(-0.05, -0.06), finger(0.05, 0.06), knuckle(side * 0.045), foldedThumb],
    point: [finger(side * -0.05, 0), knuckle(side * 0.02), knuckle(side * 0.085), foldedThumb],
  };

  const hands = {} as Record<HandShape, THREE.Group>;
  for (const shape of Object.keys(parts) as HandShape[]) {
    hands[shape] = new THREE.Group();
    hands[shape].add(ellipsoid(cream, [0, 0.12, 0], [0.14, 0.14, 0.1]), ...parts[shape]);
  }
  return hands;
}

function createArm(side: number, accent: THREE.Material, cream: THREE.Material): Arm {
  const upper = new THREE.Group();
  upper.position.set(side * SHOULDER[0], SHOULDER[1], SHOULDER[2]);
  upper.add(ellipsoid(cream, [0, 0, 0], [0.15, 0.15, 0.15]), limb(accent, [0, 0, 0], [0, UPPER_LENGTH, 0], 0.12));

  const forearm = new THREE.Group();
  const wrist = new THREE.Group();
  wrist.position.y = FOREARM_LENGTH;
  const hands = createHands(side, cream);
  wrist.add(ellipsoid(cream, [0, -0.01, 0], [0.15, 0.06, 0.14]), ...Object.values(hands));
  forearm.add(limb(accent, [0, 0, 0], [0, FOREARM_LENGTH - 0.1, 0], 0.125), wrist);

  return { side, upper, forearm, hands };
}

/** Turns a limb so it runs along `direction` while its front keeps facing the viewer. */
function aim(limbGroup: THREE.Group, direction: THREE.Vector3) {
  const up = direction.clone().normalize();
  const right = new THREE.Vector3().crossVectors(up, new THREE.Vector3(0, 0, 1)).normalize();
  const front = new THREE.Vector3().crossVectors(right, up);
  limbGroup.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, front));
}

/**
 * Two-bone IK: puts the wrist at a point in body space, elbow out to the side.
 * `wrist` is given for the right arm; x is mirrored for the left one.
 */
export function poseArm(arm: Arm, wrist: THREE.Vector3) {
  const shoulder = arm.upper.position;
  const reach = new THREE.Vector3(arm.side * wrist.x, wrist.y, wrist.z).sub(shoulder);
  const distance = THREE.MathUtils.clamp(reach.length(), 0.1, UPPER_LENGTH + FOREARM_LENGTH - 0.005);
  reach.normalize();

  const along = (UPPER_LENGTH ** 2 - FOREARM_LENGTH ** 2 + distance ** 2) / (2 * distance);
  const outward = Math.sqrt(Math.max(0, UPPER_LENGTH ** 2 - along ** 2));
  const elbowSide = new THREE.Vector3(arm.side, -0.7, -0.1).projectOnPlane(reach).normalize();
  const elbow = reach.clone().multiplyScalar(along).addScaledVector(elbowSide, outward);

  aim(arm.upper, elbow);
  arm.forearm.position.copy(shoulder).add(elbow);
  aim(arm.forearm, reach.multiplyScalar(distance).sub(elbow));
}

export function showHand(arm: Arm, shape: HandShape) {
  for (const [name, hand] of Object.entries(arm.hands)) hand.visible = name === shape;
}

const EYE_HEIGHT = { open: 1, wide: 1.18, sly: 0.55 };

export function showFace(robot: RobotRig, face: Face, isBlinking: boolean) {
  robot.eyes.forEach((eye, i) => {
    const isOpen = face.eyes[i] in EYE_HEIGHT;
    const shape = isBlinking && isOpen ? "closed" : face.eyes[i];
    const raise = face.brows?.[i] ?? 0;
    eye.happy.visible = shape === "happy";
    eye.closed.visible = shape === "closed";
    eye.open.visible = shape in EYE_HEIGHT;
    eye.open.scale.y = EYE_HEIGHT[shape as keyof typeof EYE_HEIGHT] ?? 1;
    eye.brow.position.y = BROW_Y + raise * 0.045;
    // A lowered brow dips towards the nose, which reads as mischief.
    eye.brow.rotation.z = (i === 0 ? -1 : 1) * Math.max(0, -raise) * 0.35;
  });
  for (const [name, mouth] of Object.entries(robot.mouths)) mouth.visible = name === face.mouth;
}

export function createRobot(hasSantaHat: boolean): RobotRig {
  const accent = clay(0xffffff);
  const cream = clay(COLORS.cream);
  const joint = clay(COLORS.screen, 0.45);
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  body.add(
    softBox(accent, [0, 1.0, 0], [0.47, 0.47, 0.38], 3),
    limb(joint, [0, 1.35, 0], [0, 1.6, 0], 0.16),
    createLogo(cream, accent),
    ellipsoid(cream, [0, 1.04, 0.45], [0.036, 0.036, 0.016]),
  );

  const arms = [-1, 1].map((side) => createArm(side, accent, cream)) as [Arm, Arm];
  for (const arm of arms) body.add(arm.upper, arm.forearm);

  for (const side of [-1, 1]) {
    const foot = softBox(cream, [side * 0.25, 0.13, 0.08], [0.21, 0.13, 0.28], 3);
    foot.rotation.y = side * 0.2;
    root.add(limb(joint, [side * 0.21, 0.62, 0], [side * 0.23, 0.25, 0], 0.13), foot);
  }

  const { head, ...face } = createHead(accent, cream, hasSantaHat);
  head.position.y = 2.18;
  body.add(head);

  return { root, body, head, arms, accent, ...face };
}
