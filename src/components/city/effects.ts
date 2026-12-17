import * as THREE from "three";
import type { Device } from "./constants";

export function createRain(scene: THREE.Scene, device: Device) {
  const n = device.mobile ? 1400 : 3800;
  const positions = new Float32Array(n * 6);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.LineBasicMaterial({
    color: 0x9aa6cc,
    transparent: true,
    opacity: 0.32,
    fog: true,
    depthWrite: false,
  });
  const rain = new THREE.LineSegments(geometry, material);
  const seed = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    seed[i * 3] = (Math.random() - 0.5) * 50;
    seed[i * 3 + 1] = Math.random() * 30;
    seed[i * 3 + 2] = (Math.random() - 0.5) * 60;
  }
  rain.frustumCulled = false;
  scene.add(rain);

  return {
    objects: [rain] as THREE.Object3D[],
    update(dt: number, camera: THREE.Camera) {
      const { x: cx, y: cy, z: cz } = camera.position;
      for (let i = 0; i < n; i++) {
        seed[i * 3 + 1] -= dt * 26;
        if (seed[i * 3 + 1] < -2) seed[i * 3 + 1] += 32;
        const x = cx + seed[i * 3];
        const y = Math.max(0, cy - 8 + seed[i * 3 + 1]);
        const z = cz + seed[i * 3 + 2] - 18;
        positions[i * 6] = x;
        positions[i * 6 + 1] = y;
        positions[i * 6 + 2] = z;
        positions[i * 6 + 3] = x + 0.08;
        positions[i * 6 + 4] = y + 0.75;
        positions[i * 6 + 5] = z;
      }
      geometry.attributes.position.needsUpdate = true;
      material.opacity = 0.32 * THREE.MathUtils.clamp(1 - (cy - 8) / 45, 0.15, 1);
    },
  };
}

export function createSteam(scene: THREE.Scene, points: THREE.Vector3[]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,.55)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);

  const sprites: THREE.Sprite[] = [];
  const state: { o: THREE.Vector3; t: number; sp: number }[] = [];
  for (const p of points) {
    for (let i = 0; i < 9; i++) {
      const material = new THREE.SpriteMaterial({
        map: texture,
        color: 0xb9a6d8,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      });
      const sprite = new THREE.Sprite(material);
      sprite.position.copy(p);
      scene.add(sprite);
      sprites.push(sprite);
      state.push({ o: p.clone(), t: i / 9, sp: 0.18 + Math.random() * 0.1 });
    }
  }

  return {
    objects: sprites as THREE.Object3D[],
    update(dt: number) {
      sprites.forEach((s, i) => {
        const u = state[i];
        u.t = (u.t + dt * u.sp) % 1;
        s.position.set(u.o.x + Math.sin(u.t * 6 + u.o.z) * 0.4 * u.t, u.o.y + u.t * 7, u.o.z + u.t * 1.2);
        s.scale.setScalar(1 + u.t * 5);
        s.material.opacity = Math.sin(u.t * Math.PI) * 0.22;
      });
    },
  };
}

/** Air traffic: lit flying vehicles crossing high above the avenue. */
export function createFliers(scene: THREE.Scene, device: Device) {
  const body = new THREE.BoxGeometry(2.2, 0.5, 4.5);
  const lampGeometry = new THREE.BoxGeometry(2.4, 0.12, 0.12);
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x0c0c12, metalness: 0.8, roughness: 0.35 });
  const colors = [0xff2fb9, 0x2be4ff, 0xffd27a, 0xffffff];
  const groups: THREE.Group[] = [];
  const state: { x: number; y: number; z: number; v: number }[] = [];

  for (let i = 0; i < (device.mobile ? 7 : 14); i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(body, bodyMaterial));
    const front = new THREE.MeshBasicMaterial({ color: colors[i % 4] });
    front.color.multiplyScalar(6);
    const a = new THREE.Mesh(lampGeometry, front);
    a.position.set(0, -0.3, 2.2);
    g.add(a);
    const b = new THREE.Mesh(
      lampGeometry,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2020).multiplyScalar(5) }),
    );
    b.position.set(0, -0.3, -2.2);
    g.add(b);
    const lane = i % 3;
    const u = {
      y: 28 + lane * 14 + Math.random() * 6,
      x: (Math.random() - 0.5) * 30,
      z: -Math.random() * 300 + 40,
      v: (i % 2 ? 1 : -1) * (14 + Math.random() * 12),
    };
    if (u.v > 0) g.rotation.y = Math.PI;
    scene.add(g);
    groups.push(g);
    state.push(u);
  }

  return {
    objects: groups as THREE.Object3D[],
    update(dt: number, time: number) {
      groups.forEach((g, i) => {
        const u = state[i];
        u.z += u.v * dt;
        if (u.z < -300) u.z += 340;
        else if (u.z > 40) u.z -= 340;
        g.position.set(u.x, u.y + Math.sin(time * 0.7 + u.x) * 0.6, u.z);
      });
    },
  };
}
