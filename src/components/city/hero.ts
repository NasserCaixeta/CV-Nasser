import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface HeroHandle {
  /** Position and turn the character, and blend idle/walk from the walking speed. */
  place(x: number, y: number, z: number, v: number, speed: number, camera: THREE.Camera, dt: number): void;
  update(dt: number): void;
  dispose(): void;
}

export interface HeroLights {
  rim: THREE.SpotLight;
  key: THREE.PointLight;
}

const RIM_INTENSITY = 18;
const KEY_INTENSITY = 9;

/**
 * The character's lights exist from the first frame, dark until the character arrives: adding lights
 * later would change the light count and force every material's shader to recompile mid-scroll.
 */
export function createHeroLights(scene: THREE.Scene): HeroLights {
  const rim = new THREE.SpotLight(0x7fdcff, 0, 8, 0.6, 0.6, 1.5);
  rim.position.set(1.5, 3, -2.5);
  const key = new THREE.PointLight(0xffd2b0, 0, 5, 1.5);
  key.position.set(-0.8, 1.9, 1.4);
  scene.add(rim, key);
  return { rim, key };
}

export function buildHero(gltf: GLTF, scene: THREE.Scene, lights: HeroLights): HeroHandle {
  const model = gltf.scene;
  const mixer = new THREE.AnimationMixer(model);
  const clips = gltf.animations;
  const find = (k: string) => clips.find((c) => c.name.toLowerCase().includes(k));
  const idleClip = find("idle") ?? clips[0];
  const walkClip = find("walk") ?? find("run") ?? clips[1] ?? clips[0];
  let idle: THREE.AnimationAction | undefined;
  let walk: THREE.AnimationAction | undefined;
  if (idleClip) {
    idle = mixer.clipAction(idleClip);
    idle.play();
  }
  if (walkClip && walkClip !== idleClip) {
    walk = mixer.clipAction(walkClip);
    walk.play();
    walk.weight = 0;
  }

  // Measure in the animated pose, not the bind pose: a rig whose bind pose is centred on the origin
  // would otherwise be lifted off the ground once the clip puts its feet down.
  mixer.update(0);
  model.updateMatrixWorld(true);
  model.traverse((o) => {
    if (o instanceof THREE.SkinnedMesh) o.skeleton.update();
  });
  const box = new THREE.Box3().setFromObject(model);
  const height = box.max.y - box.min.y || 1;
  const s = 1.78 / height;
  model.scale.setScalar(s);
  model.position.y = -box.min.y * s;

  const group = new THREE.Group();
  group.add(model);
  group.traverse((o) => {
    o.layers.enable(1); // layer 1 = hero mask for the ink pass
    if (!(o instanceof THREE.Mesh)) return;
    o.frustumCulled = false;
    const m = o.material;
    if (m instanceof THREE.MeshStandardMaterial) {
      m.envMapIntensity = 0.9;
      m.metalness = 0;
      m.roughness = Math.max(m.roughness ?? 1, 0.6);
    }
  });
  scene.add(group);

  // rim light so the figure separates from the background (added after the layer pass on purpose)
  const { rim, key } = lights;
  rim.target = group;
  group.add(rim, key); // re-parented from the scene, keeping their local offsets
  rim.intensity = RIM_INTENSITY;
  key.intensity = KEY_INTENSITY;

  return {
    place(x, y, z, v, speed, camera, dt) {
      group.position.set(x, y, z);
      const face = v > 0.05 ? 0 : Math.PI; // walking toward -Z faces the avenue
      const toCam = Math.atan2(camera.position.x - group.position.x, camera.position.z - group.position.z);
      let want = Math.abs(v) > 0.05 ? face : speed < 0.15 ? toCam : group.rotation.y;
      want = group.rotation.y + Math.atan2(Math.sin(want - group.rotation.y), Math.cos(want - group.rotation.y));
      group.rotation.y += (want - group.rotation.y) * Math.min(1, dt * 6);
      if (walk) {
        const w = THREE.MathUtils.clamp(speed / 1.2, 0, 1);
        walk.weight = w;
        if (idle) idle.weight = 1 - w;
        walk.timeScale = THREE.MathUtils.clamp(speed / 1.4, 0.6, 1.8);
      }
    },
    update(dt) {
      mixer.update(dt);
    },
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    },
  };
}
