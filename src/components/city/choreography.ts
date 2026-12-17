import * as THREE from "three";
import type { Device } from "./constants";

// The character walks down the left sidewalk. Camera keys are offsets from the character.
export const WALK_X = -9.3;
export const Z0 = 32;
export const Z1 = -150;
export const SIDEWALK_Y = 0.1; // top of the left sidewalk mesh (the road is at 0)
const TOWER = new THREE.Vector3(0, 150, -262); // the last look target is absolute

type Vec3 = [number, number, number];
interface CameraKey {
  /** Informational only: CatmullRomCurve3 spaces the points evenly over 0..1. */
  t: number;
  camera: Vec3;
  look: Vec3;
}

export function cameraKeys(mobile: boolean): CameraKey[] {
  return [
    // opening close-up: on desktop the face sits right of the title card, on phones above it
    mobile
      ? { t: 0, camera: [0.15, 1.45, 1.9], look: [0, 1.0, 0] }
      : { t: 0, camera: [-0.05, 1.6, 1.75], look: [-0.4, 1.45, 0] },
    { t: 0.07, camera: [-1.2, 1.65, 3.6], look: [1.6, 1.4, -8] },
    { t: 0.2, camera: [4.2, 2.2, 3.6], look: [-1.2, 1.5, -10] },
    { t: 0.4, camera: [7, 13, 16], look: [0, 7, -34] },
    { t: 0.6, camera: [3.8, 1.25, -5.2], look: [0, 1.35, 0] },
    { t: 0.8, camera: [-1.5, 2.6, 6.5], look: [3, 7, -22] },
    { t: 1, camera: [10, 52, 22], look: [0, 150, -262] },
  ];
}

const ease = (x: number) => x * x * (3 - 2 * x);
export const heroZ = (t: number) => Z0 + (Z1 - Z0) * ease(Math.min(1, t / 0.92));

export interface Motion {
  z: number;
  v: number;
  speed: number;
}

export function createChoreography(camera: THREE.PerspectiveCamera, device: Device) {
  const keys = cameraKeys(device.mobile);
  const curve = (pick: (k: CameraKey) => Vec3) =>
    new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...pick(k))), false, "centripetal");
  const camCurve = curve((k) => k.camera);
  const lookCurve = curve((k) => k.look);

  let target = 0;
  let prog = 0;
  let lastZ = Z0;
  let speed = 0;
  const tmpC = new THREE.Vector3();
  const tmpL = new THREE.Vector3();
  const hero = new THREE.Vector3();
  const want = new THREE.Vector3();
  const lookNow = new THREE.Vector3(0, 2, 0);

  return {
    setTarget(fraction: number) {
      target = fraction;
    },
    update(dt: number): Motion {
      prog += (target - prog) * Math.min(1, dt * (device.reduced ? 20 : 3.2));
      const z = heroZ(prog);
      hero.set(WALK_X, 0, z);
      camCurve.getPoint(prog, tmpC);
      lookCurve.getPoint(prog, tmpL);
      camera.position.copy(hero).add(tmpC);
      // blend the final look target from character-relative to absolute (the tower)
      const k = THREE.MathUtils.smoothstep(prog, 0.82, 1);
      want.copy(hero).add(tmpL).lerp(TOWER, k);
      lookNow.lerp(want, Math.min(1, dt * 8));
      camera.lookAt(lookNow);
      const v = (z - lastZ) / Math.max(dt, 1e-3);
      lastZ = z;
      speed += (Math.abs(v) - speed) * Math.min(1, dt * 6);
      return { z, v, speed };
    },
  };
}
