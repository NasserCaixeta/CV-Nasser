import * as THREE from "three";

/** Upload budget per frame, in pixels: one 2048² texture, or a handful of small ones. */
const PIXELS_PER_FRAME = 2048 * 2048;
// requestAnimationFrame never fires in a background tab; a timer keeps the warm-up going there
const nextFrame = () =>
  new Promise<void>((resolve) => (document.hidden ? setTimeout(resolve, 0) : requestAnimationFrame(() => resolve())));

/**
 * Upload every texture under `root` and compile its shaders now, while the loading screen is up,
 * so the GPU never stalls on them the first time an object scrolls into view. Uploads are spread
 * over frames by pixel count, so the tab keeps responding.
 */
export async function warmUp(
  renderer: THREE.WebGLRenderer,
  root: THREE.Object3D,
  isCancelled: () => boolean,
  compile: (root: THREE.Object3D) => Promise<void>,
): Promise<void> {
  const textures = new Set<THREE.Texture>();
  root.traverse((o) => {
    const material = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!material) return;
    for (const m of Array.isArray(material) ? material : [material]) {
      for (const value of Object.values(m)) if (value instanceof THREE.Texture) textures.add(value);
    }
  });

  let budget = PIXELS_PER_FRAME;
  for (const texture of textures) {
    const image = texture.image as { width?: number; height?: number } | undefined;
    const pixels = (image?.width ?? 0) * (image?.height ?? 0);
    if (pixels > budget && budget < PIXELS_PER_FRAME) {
      await nextFrame();
      budget = PIXELS_PER_FRAME;
    }
    if (isCancelled()) return;
    renderer.initTexture(texture);
    budget -= pixels;
  }
  if (isCancelled()) return;
  await compile(root);
}
