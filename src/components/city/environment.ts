import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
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

export interface WetStreet {
  reflector: Reflector;
  /** Cel-shade a material; `wet` > 0 also mixes in the street reflection. */
  toonify(material: THREE.Material, wet?: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

export function createWetStreet(scene: THREE.Scene, device: Device): WetStreet {
  const rw = device.mobile ? 0.35 : 0.5;
  const reflector = new Reflector(new THREE.PlaneGeometry(40, 320), {
    textureWidth: window.innerWidth * rw,
    textureHeight: window.innerHeight * rw,
    clipBias: 0.003,
    color: 0xffffff,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.set(0, 0.02, -100);
  const reflectorMaterial = reflector.material as THREE.ShaderMaterial;
  reflectorMaterial.colorWrite = false;
  reflectorMaterial.depthWrite = false;
  reflector.renderOrder = -10;
  scene.add(reflector);
  reflector.updateMatrixWorld();

  const reflInv = reflector.matrixWorld.clone().invert();
  const rtex: { value: THREE.Texture } = { value: reflector.getRenderTarget().texture };
  const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  blank.needsUpdate = true;
  // while the reflector renders its own pass, wet materials must not sample the target being written
  const original = reflector.onBeforeRender;
  reflector.onBeforeRender = function (this: Reflector, ...args: Parameters<THREE.Object3D["onBeforeRender"]>) {
    rtex.value = blank;
    original.apply(this, args);
    rtex.value = reflector.getRenderTarget().texture;
  };

  const patched = new Set<THREE.Material>();

  function toonify(mat: THREE.Material, wet = 0) {
    if (patched.has(mat) || !(mat instanceof THREE.MeshStandardMaterial)) return;
    patched.add(mat);
    if (wet) mat.envMapIntensity = 0.6;
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(
        "#include <lights_fragment_end>",
        "#include <lights_fragment_end>\n" + CEL,
      );
      if (!wet) return;
      sh.uniforms.tRefl = rtex;
      sh.uniforms.uTM = reflectorMaterial.uniforms.textureMatrix;
      sh.uniforms.uRInv = { value: reflInv };
      sh.uniforms.uStr = { value: wet };
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nuniform mat4 uTM; uniform mat4 uRInv; varying vec4 vRefl;")
        .replace(
          "#include <worldpos_vertex>",
          "#include <worldpos_vertex>\nvRefl = uTM * uRInv * modelMatrix * vec4(transformed,1.0);",
        );
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D tRefl; uniform float uStr; varying vec4 vRefl;")
        .replace(
          "#include <opaque_fragment>",
          `
        { vec2 ruv = vRefl.xy / vRefl.w + normal.xy * 0.045;
          vec3 refl = texture2D(tRefl, ruv).rgb;
          float wet = pow(clamp(1.0 - roughnessFactor, 0.0, 1.0), 2.2);
          float NdV = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
          float fr = 0.25 + 0.75 * pow(1.0 - NdV, 4.0);
          outgoingLight += refl * wet * fr * uStr; }
        #include <opaque_fragment>`,
        );
    };
    mat.needsUpdate = true;
  }

  return {
    reflector,
    toonify,
    resize(width, height) {
      reflector.getRenderTarget().setSize(width * rw, height * rw);
    },
    dispose() {
      blank.dispose();
      reflector.dispose();
    },
  };
}
