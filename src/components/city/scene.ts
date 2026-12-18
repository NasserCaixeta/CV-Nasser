import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { getScrollFraction } from "@/lib/scroll";
import { CITY_ASSETS, detectDevice } from "./constants";
import { SIDEWALK_Y, WALK_X, createChoreography } from "./choreography";
import { addLights, addSky, createToonShading } from "./environment";
import { buildCity, type CityHandle } from "./city";
import { buildHero, createHeroLights, type HeroHandle } from "./hero";
import { createFliers, createRain, createSteam } from "./effects";
import { createPost } from "./postprocessing";
import { addTowerSign } from "./sign";
import { warmUp } from "./warmup";

export interface CitySceneCallbacks {
  /** fraction 0..1 of all bytes, and bytes loaded so far */
  onProgress(fraction: number, bytes: number): void;
  onReady(): void;
  onError(error: unknown): void;
}

export interface CityScene {
  dispose(): void;
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (!material) return;
    for (const m of Array.isArray(material) ? material : [material]) {
      for (const value of Object.values(m)) if (value instanceof THREE.Texture) value.dispose();
      m.dispose();
    }
  });
}

export function createCityScene(canvas: HTMLCanvasElement, callbacks: CitySceneCallbacks): CityScene {
  const device = detectDevice();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  } catch (error) {
    callbacks.onError(error);
    return { dispose() {} };
  }
  // Render at up to 2x so phone screens (DPR 2-3) stay sharp; the loop steps this down on slow GPUs.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  try {
    return build(renderer);
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    callbacks.onError(error);
    return { dispose() {} };
  }

  function build(renderer: THREE.WebGLRenderer): CityScene {
    const scene = new THREE.Scene();
    const fog = new THREE.Color(0x1a1438);
    scene.fog = new THREE.FogExp2(fog, 0.0042);
    scene.background = fog.clone();
    const camera = new THREE.PerspectiveCamera(device.mobile ? 62 : 52, 1, 0.1, 900);
    camera.position.set(-11, 1.7, 36);

    addSky(scene);
    const lights = addLights(scene, device);
    const toon = createToonShading();
    const rain = createRain(scene, device);
    const fliers = createFliers(scene, device);
    const heroLights = createHeroLights(scene);
    let steam: ReturnType<typeof createSteam> | null = null;
    let city: CityHandle | null = null;
    let hero: HeroHandle | null = null;

    const post = createPost({
      renderer,
      scene,
      camera,
      device,
      hidden: () => [...rain.objects, ...(steam?.objects ?? []), ...fliers.objects],
      hasHero: () => hero !== null,
    });
    const choreography = createChoreography(camera, device);

    let disposed = false;
    let raf = 0;
    const clock = new THREE.Clock();

    // ------------------------------------------------------------ loading
    const manager = new THREE.LoadingManager();
    // fetch and start the decoder now, while city.glb is still downloading
    const draco = new DRACOLoader(manager).setDecoderPath(CITY_ASSETS.draco).preload();
    const loader = new GLTFLoader(manager).setDRACOLoader(draco);
    const downloaded: Record<string, [number, number]> = {};
    const load = (url: string) =>
      new Promise<GLTF>((resolve, reject) =>
        loader.load(
          url,
          resolve,
          (e) => {
            downloaded[url] = [e.loaded, e.total || e.loaded];
            // the loading screen waits for the city only; the character streams in afterwards
            const [a, b] = downloaded[CITY_ASSETS.city] ?? [0, 0];
            if (!disposed && url === CITY_ASSETS.city) callbacks.onProgress(b ? a / b : 0, a);
          },
          reject,
        ),
      );

    // ------------------------------------------------------------ loop
    // Adaptive resolution: if a 2s window averages under ~40fps, lower the pixel ratio a step (floor 1x).
    let perfFrames = 0;
    let perfTime = -1.5; // skip the first 1.5s (shader compile, asset upload)
    function adaptResolution(raw: number) {
      perfTime += raw;
      if (perfTime <= 0) return;
      perfFrames++;
      if (perfTime < 2) return;
      const slow = perfTime / perfFrames > 1 / 40;
      const pr = renderer.getPixelRatio();
      if (slow && pr > 1) {
        renderer.setPixelRatio(Math.max(1, pr - 0.25));
        onResize();
      }
      perfFrames = 0;
      perfTime = 0;
    }

    function frame() {
      const raw = clock.getDelta();
      const dt = Math.min(raw, 0.05);
      adaptResolution(raw);
      const t = clock.elapsedTime;
      const { z, v, speed } = choreography.update(dt);
      hero?.place(WALK_X, SIDEWALK_Y, z, v, speed, camera, dt);
      lights.updateLamps(camera.position.z);
      city?.update(dt);
      if (!device.reduced) {
        rain.update(dt, camera);
        steam?.update(dt);
        fliers.update(dt, t);
      }
      hero?.update(dt);
      post.render(t);
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (disposed || raf || document.hidden) return;
      clock.getDelta(); // drop the time spent paused
      perfFrames = 0;
      perfTime = -0.5;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    // ------------------------------------------------------------ events
    const onScroll = () => choreography.setTarget(getScrollFraction());
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      post.resize(w, h);
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 68 : 52;
      camera.updateProjectionMatrix();
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (city) start();
    };
    onResize();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    // The city alone gates the loading screen; the character joins whenever it arrives. Its download
    // starts only once the city's is done, so the two never split the bandwidth on a slow connection.
    let heroLoad: Promise<GLTF> | null = null;
    // GPU resources are freed only after a pending compile settles: three polls the materials meanwhile
    let warming: Promise<void> = Promise.resolve();
    const cityReady = load(CITY_ASSETS.city).then(async (cityGltf) => {
      if (disposed) return false;
      heroLoad = load(CITY_ASSETS.character);
      heroLoad.catch(() => {}); // handled below, once the city is up
      city = buildCity(cityGltf, { scene, renderer, toon, device });
      addTowerSign(scene, device);
      steam = createSteam(scene, city.steamPoints);
      // GPU uploads and shader compiles happen behind the loading screen, then one full frame
      // (post-processing included) so its passes are compiled too
      warming = warmUp(renderer, scene, () => disposed, (root) => post.compile(root, false));
      await warming;
      if (disposed) return false;
      post.render(0);
      performance.mark("city:ready");
      callbacks.onReady();
      start();
      return true;
    });
    cityReady.catch((error) => {
      if (!disposed) callbacks.onError(error);
    });

    cityReady
      .then(async (ok) => {
        if (!ok || !heroLoad) return;
        const heroGltf = await heroLoad;
        if (disposed) return;
        warming = warmUp(renderer, heroGltf.scene, () => disposed, post.compile);
        await warming;
        if (disposed) return;
        hero = buildHero(heroGltf, scene, heroLights);
        performance.mark("city:hero");
      })
      .catch((error) => {
        if (!disposed && city) console.warn("[city] character unavailable, rendering the city without it", error);
      });

    return {
      dispose() {
        if (disposed) return;
        disposed = true;
        stop();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibility);
        warming.catch(() => {}).finally(() => {
          hero?.dispose();
          city?.dispose();
          post.dispose();
          disposeTree(scene);
          draco.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
        });
      },
    };
  }
}
