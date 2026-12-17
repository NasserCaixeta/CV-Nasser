import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Device } from "./constants";
import type { WetStreet } from "./environment";

interface CityContext {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  street: WetStreet;
  device: Device;
}

export interface CityHandle {
  steamPoints: THREE.Vector3[];
  update(dt: number): void;
  dispose(): void;
}

export function buildCity(gltf: GLTF, { scene, renderer, street, device }: CityContext): CityHandle {
  const city = gltf.scene;
  const steamPoints: THREE.Vector3[] = [];
  const flicker: THREE.MeshStandardMaterial[] = [];
  const cars: { o: THREE.Object3D; v: number }[] = [];

  city.traverse((o) => {
    if (o.name.startsWith("steam_")) steamPoints.push(o.getWorldPosition(new THREE.Vector3()));
    if (!(o instanceof THREE.Mesh)) return;
    o.matrixAutoUpdate = o.name.startsWith("car_drive");
    if (!o.matrixAutoUpdate) o.updateMatrix();
    const materials: THREE.Material[] = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of materials) {
      if (!(m instanceof THREE.MeshStandardMaterial)) continue;
      const n = m.name || "";
      street.toonify(m, n === "Road_Wet" ? 1.25 : n === "Sidewalk_Wet" ? 0.7 : 0);
      if (n.startsWith("Neon_") && Math.random() < 0.5 && !flicker.includes(m)) flicker.push(m);
      // Same as the sketch: this runs once per mesh, so a shared facade material is boosted per use.
      // The look was tuned with this behavior, so it is kept on purpose.
      if (n.startsWith("Facade")) {
        m.emissiveIntensity *= 1.15;
        m.envMapIntensity = 0.35;
      }
      if (n.startsWith("Paint")) m.envMapIntensity = 1.4;
      for (const t of [m.map, m.emissiveMap, m.normalMap, m.roughnessMap]) {
        if (t) t.anisotropy = device.mobile ? 2 : 8;
      }
    }
  });

  city.traverse((o) => {
    // only the car's root moves: its parts (paint, glass, wheels) are children named car_drive_N_k
    if (o.name.startsWith("car_drive") && !(o.parent && o.parent.name.startsWith("car_drive"))) {
      o.traverse((p) => {
        p.frustumCulled = false;
      });
      // the avenue runs along -Z; a car on the +x side drives towards -Z
      cars.push({ o, v: (o.position.x > 0 ? -1 : 1) * (9 + Math.random() * 7) });
    }
  });

  const baseIntensity = new Map(flicker.map((m) => [m, m.emissiveIntensity]));
  scene.add(city);

  // environment map captured from inside the street: neon in car paint, glass and puddles
  const pmrem = new THREE.PMREMGenerator(renderer);
  const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  const cubeCamera = new THREE.CubeCamera(0.5, 400, cubeRT);
  cubeCamera.position.set(0, 6, -60);
  street.reflector.visible = false;
  cubeCamera.update(renderer, scene);
  street.reflector.visible = true;
  const envRT = pmrem.fromCubemap(cubeRT.texture);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.9;

  let flickerTimer = 0;

  return {
    steamPoints,
    update(dt) {
      for (const c of cars) {
        c.o.position.z += c.v * dt;
        if (c.o.position.z < -250) c.o.position.z += 290;
        else if (c.o.position.z > 40) c.o.position.z -= 290;
      }
      // neon flicker: an occasional sign stutters like a failing transformer
      if ((flickerTimer -= dt) < 0) {
        flickerTimer = 0.05 + Math.random() * 0.4;
        for (const m of flicker) m.emissiveIntensity = baseIntensity.get(m)! * (Math.random() < 0.06 ? 0.15 : 1);
      }
    },
    dispose() {
      envRT.dispose();
      cubeRT.dispose();
      pmrem.dispose();
    },
  };
}
