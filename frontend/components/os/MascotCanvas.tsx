"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { isHolidaySeason } from "@/lib/holiday-season";
import type { Act } from "@/lib/mascot-acts";
import { createRobot } from "@/lib/mascot-model";
import { createPerformer, type PerformerInput } from "@/lib/mascot-performer";

/** Where the cursor is relative to the mascot, each axis from -1 to 1 (y up). */
export interface LookTarget {
  x: number;
  y: number;
}

interface MascotCanvasProps {
  lookRef: RefObject<LookTarget>;
  isDozing: boolean;
  isHeld: boolean;
  isWaving: boolean;
  /** Out of sight, so there is no point drawing. */
  isCovered?: boolean;
  /** Each new value makes the mascot hop. */
  hopCount: number;
  /** Played instead of random acts. */
  script?: Act;
  /** Any CSS colour. */
  accentColor: string;
  reduced: boolean;
  onUnsupported: () => void;
}

/** Milliseconds between drawings. Only dragging needs the full speed of the screen. */
function getFrameGap({ isHeld, isDozing }: MascotCanvasProps) {
  if (isHeld) return 0;
  return isDozing ? 50 : 33;
}

function createStage(host: HTMLDivElement) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  host.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(20, host.clientWidth / host.clientHeight, 0.1, 50);
  camera.position.set(0, 1.95, 10.4);
  camera.lookAt(0, 1.68, 0);

  const scene = new THREE.Scene();
  const key = new THREE.DirectionalLight(0xfff1e0, 2.6);
  key.position.set(3, 5, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.normalBias = 0.05;
  key.shadow.bias = -0.002;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 3, bottom: -2.5 });
  // The rim light keeps the robot's edges readable on the dark theme.
  const rim = new THREE.DirectionalLight(0xffd9b8, 2.2);
  rim.position.set(-4, 4, -4);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9a98a, 1.7), key, rim);

  return { renderer, camera, scene };
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    object.material.dispose();
  });
}

export default function MascotCanvas(props: MascotCanvasProps) {
  const { reduced, accentColor, script, onUnsupported } = props;
  const hostRef = useRef<HTMLDivElement>(null);
  // With no loop to pick up changes, the still frame is redrawn instead.
  const stillColor = reduced ? accentColor : null;
  const stillScript = reduced ? script : null;
  // The animation loop reads the latest props without rebuilding the scene.
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let stage: ReturnType<typeof createStage>;
    try {
      stage = createStage(host);
    } catch {
      onUnsupported();
      return;
    }

    const { renderer, camera, scene } = stage;
    const robot = createRobot(isHolidaySeason(new Date()));
    scene.add(robot.root);

    const readInput = (): PerformerInput => {
      const { lookRef, isDozing, isHeld, isWaving, hopCount, script: latestScript } = propsRef.current;
      return { look: lookRef.current, isDozing, isHeld, isGreeting: isWaving, hopCount, script: latestScript };
    };
    const performer = createPerformer(robot, readInput());

    let frame = 0;
    let previous = performance.now();

    if (reduced) {
      robot.accent.color.set(accentColor);
      performer.holdStill();
      renderer.render(scene, camera);
    } else {
      const animate = (now: number) => {
        frame = requestAnimationFrame(animate);
        // The slack stops a frame that lands a moment early from being skipped.
        if (propsRef.current.isCovered || now - previous < getFrameGap(propsRef.current) - 3) return;
        // Capped so returning to a background tab does not jump.
        performer.step(Math.min((now - previous) / 1000, 0.05), readInput());
        previous = now;
        robot.accent.color.set(propsRef.current.accentColor);
        renderer.render(scene, camera);
      };
      frame = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(frame);
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
    // stillColor stands in for accentColor, which the running loop reads from propsRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, stillColor, stillScript, onUnsupported]);

  return <div ref={hostRef} className="h-full w-full" />;
}
