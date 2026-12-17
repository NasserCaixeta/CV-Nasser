import * as THREE from "three";
import type { Device } from "./constants";

/** Sky dome: deep violet with a sodium/magenta glow near the horizon (city light pollution). */
export function addSky(scene: THREE.Scene) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader:
      "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec3 p;
      void main(){ float h = clamp(p.y,0.,1.);
        vec3 top = vec3(.02,.03,.09), mid = vec3(.08,.07,.22), hor = vec3(.45,.2,.38);
        vec3 c = mix(hor, mid, smoothstep(0.,.12,h)); c = mix(c, top, smoothstep(.1,.55,h));
        gl_FragColor = vec4(c,1.); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), material));
}

/** Hemisphere light, coloured neon fills, and a small pool of street lights that follows the camera. */
export function addLights(scene: THREE.Scene, device: Device) {
  scene.add(new THREE.HemisphereLight(0x8fa4ff, 0x2a2238, 1.7));

  const lamps: THREE.Vector3[] = [];
  for (let y = -34; y < 240; y += 16) {
    if (Math.abs(y - 75) < 9 || Math.abs(y - 160) < 9) continue;
    lamps.push(new THREE.Vector3(-5.1, 7.4, -y), new THREE.Vector3(5.1, 7.4, -y));
  }
  const pool: THREE.PointLight[] = [];
  for (let i = 0; i < (device.mobile ? 4 : 8); i++) {
    const light = new THREE.PointLight(0xffa25a, 40, 24, 1.7);
    scene.add(light);
    pool.push(light);
  }

  const neon: [number, number, number, number][] = [
    [0xff2fb9, -10, 5, -20],
    [0x2be4ff, 10, 6, -55],
    [0xff2fb9, 10, 6, -95],
    [0x8a5cff, -10, 7, -130],
    [0x2be4ff, -10, 5, -180],
    [0xffa040, 10, 6, -210],
  ];
  for (const [color, x, y, z] of neon) {
    const light = new THREE.PointLight(color, 55, 26, 1.7);
    light.position.set(x, y, z);
    scene.add(light);
  }

  return {
    /** Move the light pool to the lamps nearest the camera. */
    updateLamps(cameraZ: number) {
      lamps.sort((a, b) => Math.abs(a.z - cameraZ + 8) - Math.abs(b.z - cameraZ + 8));
      pool.forEach((light, i) => light.position.copy(lamps[i]));
    },
  };
}

// cel shading: direct light falls into a few flat bands, like an inked illustration
const CEL = `
  { vec3 dd = reflectedLight.directDiffuse; float l = max(max(dd.r, dd.g), dd.b);
    if (l > 1e-4) { float b = l * 3.0; float q = (floor(b) + smoothstep(0.42, 0.58, fract(b))) / 3.0;
      reflectedLight.directDiffuse = dd * (max(q, 0.06) / l); }
    vec3 ds = reflectedLight.directSpecular; float ls = max(max(ds.r, ds.g), ds.b);
    if (ls > 1e-4) reflectedLight.directSpecular = ds * (smoothstep(0.25, 0.32, ls) * 1.4 / ls); }`;

export interface ToonShading {
  /** Cel-shade a material (direct light in a few flat bands). */
  toonify(material: THREE.Material): void;
}

export function createToonShading(): ToonShading {
  const patched = new Set<THREE.Material>();
  return {
    toonify(mat) {
      if (patched.has(mat) || !(mat instanceof THREE.MeshStandardMaterial)) return;
      patched.add(mat);
      mat.onBeforeCompile = (sh) => {
        sh.fragmentShader = sh.fragmentShader.replace(
          "#include <lights_fragment_end>",
          "#include <lights_fragment_end>\n" + CEL,
        );
      };
      mat.needsUpdate = true;
    },
  };
}
