import * as THREE from "three";

// Front face of the landmark tower at the end of the avenue (mega_0 in city.glb, z ≈ -246.7).
// The last camera shot looks up at it, as the sketch's Blender build did with its NASSER.AI sign.
const SIGN_POSITION = new THREE.Vector3(0, 168, -246.2);
const SIGN_WIDTH = 34;
const SIGN_HEIGHT = 10;
const TEXT = "NASSER.AI";

function drawSign(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  const family =
    getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "sans-serif";

  ctx.clearRect(0, 0, w, h);
  // dark backing plate with a thin pink frame
  ctx.fillStyle = "rgba(10, 6, 20, 0.92)";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255, 47, 185, 0.55)";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.font = `700 ${Math.round(h * 0.62)}px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // neon tube: wide pink glow, then a hot near-white core
  ctx.shadowColor = "#ff2fb9";
  ctx.shadowBlur = 40;
  ctx.fillStyle = "#ff2fb9";
  ctx.fillText(TEXT, w / 2, h / 2 + 4);
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#ffd6f2";
  ctx.fillText(TEXT, w / 2, h / 2 + 4);
}

/** Pink neon NASSER.AI sign high on the end-of-avenue tower. Disposed with the scene tree. */
export function addTowerSign(scene: THREE.Scene, device: { mobile: boolean }) {
  const canvas = document.createElement("canvas");
  canvas.width = device.mobile ? 1024 : 2048;
  canvas.height = Math.round((canvas.width * SIGN_HEIGHT) / SIGN_WIDTH);
  drawSign(canvas);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = device.mobile ? 2 : 8;

  // above 1.0 so the bloom pass (threshold 0.92) makes the letters glow; kept out of the fog
  const material = new THREE.MeshBasicMaterial({ map: texture, color: new THREE.Color(1.6, 1.6, 1.6), fog: false });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(SIGN_WIDTH, SIGN_HEIGHT), material);
  sign.name = "tower_sign";
  sign.position.copy(SIGN_POSITION);
  sign.matrixAutoUpdate = false;
  sign.updateMatrix();
  scene.add(sign);

  // redraw once the display font is surely loaded, so the canvas does not keep a fallback face
  document.fonts?.ready.then(() => {
    drawSign(canvas);
    texture.needsUpdate = true;
  });
}
