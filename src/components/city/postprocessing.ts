import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";
import type { Device } from "./constants";

const FULLSCREEN_VERT =
  "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }";

interface PostOptions {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  device: Device;
  /** Objects hidden from the depth/mask passes (rain, steam, fliers). */
  hidden: () => THREE.Object3D[];
  hasHero: () => boolean;
}

export interface Post {
  render(time: number): void;
  /**
   * Compile the shader variants `root` will need in every pass (the scene pass into the composer's
   * target, the depth and mask overrides) without drawing a frame, so it can join the scene mid-scroll.
   */
  compile(root: THREE.Object3D, withMask?: boolean): Promise<void>;
  resize(width: number, height: number): void;
  dispose(): void;
}

export function createPost({ renderer, scene, camera, device, hidden, hasHero }: PostOptions): Post {
  const composer = new EffectComposer(renderer);
  // the ink lines get depth from their own half-res pass (sharing the composer's depth causes a feedback loop)
  const depthRT = new THREE.WebGLRenderTarget(2, 2);
  const maskRT = new THREE.WebGLRenderTarget(2, 2); // where the character is: no ink lines on or around him
  const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  const maskMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  function renderDepth() {
    const hide = hidden();
    const visible = hide.map((o) => o.visible);
    hide.forEach((o) => (o.visible = false));
    const background = scene.background;
    scene.background = null;
    scene.overrideMaterial = depthMat;
    renderer.setRenderTarget(depthRT);
    renderer.setClearColor(0xffffff, 1);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(maskRT);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    if (hasHero()) {
      scene.overrideMaterial = maskMat;
      camera.layers.set(1);
      renderer.render(scene, camera);
      camera.layers.set(0);
    }
    renderer.setRenderTarget(null);
    scene.overrideMaterial = null;
    scene.background = background;
    hide.forEach((o, i) => (o.visible = visible[i]));
  }

  async function compile(root: THREE.Object3D, withMask = true) {
    const meshes: THREE.Mesh[] = [];
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) meshes.push(o);
    });
    const own = meshes.map((m) => m.material);
    const previous = renderer.getRenderTarget();
    // compileAsync picks the variants synchronously, so each pass's state is set only around the
    // call and restored before any frame of the running loop can see it
    const kick = (target: THREE.WebGLRenderTarget, override?: THREE.Material, layer = 0) => {
      if (override) meshes.forEach((m) => (m.material = override));
      renderer.setRenderTarget(target);
      camera.layers.set(layer); // the mask pass sees only layer 1, and so no lights
      try {
        return renderer.compileAsync(root, camera, scene);
      } finally {
        camera.layers.set(0);
        renderer.setRenderTarget(previous);
        meshes.forEach((m, i) => (m.material = own[i]));
      }
    };
    const pending = [kick(composer.readBuffer), kick(depthRT, depthMat)];
    if (withMask) pending.push(kick(maskRT, maskMat, 1));
    await Promise.all(pending);
  }

  composer.addPass(new RenderPass(scene, camera));

  // ink outlines from depth discontinuities, fading out with distance like a comic panel's linework
  const ink = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      tDepth: { value: null },
      tMask: { value: null },
      px: { value: new THREE.Vector2() },
      near: { value: camera.near },
      far: { value: camera.far },
    },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: `#include <packing>
    uniform sampler2D tDiffuse, tDepth, tMask; uniform vec2 px; uniform float near, far; varying vec2 vUv;
    float L(vec2 u){ float d = unpackRGBAToDepth(texture2D(tDepth, u)); return near * far / (far - d * (far - near)); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float d0 = L(vUv);
      float e = 0.;
      e = max(e, abs(L(vUv + vec2(px.x, 0.)) - d0)); e = max(e, abs(L(vUv - vec2(px.x, 0.)) - d0));
      e = max(e, abs(L(vUv + vec2(0., px.y)) - d0)); e = max(e, abs(L(vUv - vec2(0., px.y)) - d0));
      float lx = abs(L(vUv + vec2(px.x, 0.)) + L(vUv - vec2(px.x, 0.)) - 2. * d0);
      float ly = abs(L(vUv + vec2(0., px.y)) + L(vUv - vec2(0., px.y)) - 2. * d0);
      float crease = smoothstep(0.004, 0.012, max(lx, ly) / d0);
      float edge = max(smoothstep(0.02, 0.05, e / d0), crease * 0.8) * (1. - smoothstep(90., 260., d0));
      float hm = texture2D(tMask, vUv).r;
      hm = max(hm, texture2D(tMask, vUv + vec2(px.x * 2., 0.)).r); hm = max(hm, texture2D(tMask, vUv - vec2(px.x * 2., 0.)).r);
      hm = max(hm, texture2D(tMask, vUv + vec2(0., px.y * 2.)).r); hm = max(hm, texture2D(tMask, vUv - vec2(0., px.y * 2.)).r);
      edge *= 1. - hm;
      c.rgb = mix(c.rgb, vec3(0.02, 0.01, 0.04), edge);
      gl_FragColor = c; }`,
  });
  // ShaderPass clones uniforms and drops render-target textures, so set them after construction
  ink.uniforms.tMask.value = maskRT.texture;
  ink.uniforms.tDepth.value = depthRT.texture;
  composer.addPass(ink);

  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), device.mobile ? 0.38 : 0.42, 0.3, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, t: { value: 0 }, ca: { value: device.mobile ? 0.0008 : 0.0015 } },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float t, ca; varying vec2 vUv;
    void main(){ vec2 d = vUv - .5; float r = dot(d,d);
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float lu = dot(c, vec3(.299,.587,.114)); c = mix(vec3(lu), c, 1.35);
      c *= 1. - r * .55;
      gl_FragColor = vec4(c, 1.); }`,
  });
  composer.addPass(grade);

  const fxaa = new ShaderPass(FXAAShader);
  composer.addPass(fxaa);

  return {
    compile,
    render(time) {
      grade.uniforms.t.value = time % 10;
      if (ink.enabled) renderDepth();
      composer.render();
    },
    resize(width, height) {
      composer.setSize(width, height);
      const pr = renderer.getPixelRatio();
      depthRT.setSize(Math.round(width * pr * 0.5), Math.round(height * pr * 0.5));
      maskRT.setSize(Math.round(width * pr * 0.5), Math.round(height * pr * 0.5));
      ink.uniforms.px.value.set(1 / (width * pr * 0.5), 1 / (height * pr * 0.5));
      fxaa.uniforms.resolution.value.set(1 / (width * pr), 1 / (height * pr));
      const bloomScale = device.mobile ? 0.35 : 0.5;
      bloom.resolution.set(width * bloomScale, height * bloomScale);
    },
    dispose() {
      for (const pass of composer.passes) pass.dispose();
      composer.dispose();
      depthRT.dispose();
      maskRT.dispose();
      depthMat.dispose();
      maskMat.dispose();
    },
  };
}
