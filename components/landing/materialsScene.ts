/*
 * A tyre made of loose pieces turns, then comes apart into the four raw materials recovered from it:
 * powder, granules, chips and steel wire, each a slowly turning cluster. setProgress() goes from 0
 * (whole tyre) to 1; the pieces trail the scroll a little and keep drifting while the box is on screen.
 * Loaded on demand by <Materials> (Materials.tsx), so three.js stays out of the first page load.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const FOV = 26;
const HALF_H = 2; // half the height the camera sees at the pieces' depth: the scene's unit
const BREAK = [0.2, 0.62]; // the share of the progress over which the tyre comes apart
const STAGGER = 0.4; // how much later the last piece sets off than the first

export type MaterialsScene = { setProgress(p: number): void; setVisible(v: boolean): void; resize(): void; dispose(): void };

/** one kind of piece: its instances, their places in the tyre and in their cluster */
type Kind = {
  meshes: THREE.InstancedMesh[];
  n: number;
  cluster: number;
  ring: Float32Array;
  home: Float32Array;
  axis: Float32Array;
  phase: Float32Array;
  delay: Float32Array;
  size: Float32Array;
  flat: THREE.Vector3;
};

/** the same pieces on every visit */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function createMaterials(host: HTMLElement): MaterialsScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight(0xfff3e6, 3);
  key.position.set(-3, 5, 5);
  const back = new THREE.DirectionalLight(0xdfe6ff, 2);
  back.position.set(4, 2, -4);
  scene.add(key, back);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = HALF_H / Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  const rnd = random(7);
  const between = (a: number, b: number) => a + (b - a) * rnd();
  const geos: THREE.BufferGeometry[] = [];
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.82, flatShading: true });
  const core = new THREE.MeshStandardMaterial({ color: 0x0f1013, roughness: 0.9, transparent: true });
  const steel = new THREE.MeshStandardMaterial({ color: 0xb4bac4, metalness: 1, roughness: 0.28 });
  const shadowTex = shadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

  /* ---------- pieces ---------- */
  /** an irregular torn lump: each corner of an icosahedron pushed in or out */
  const lump = (detail: number, rough: number) => {
    const geo = new THREE.IcosahedronGeometry(1, detail);
    const p = geo.attributes.position;
    const push = new Map<string, number>(); // faces do not share corners, so equal corners must move alike
    for (let i = 0; i < p.count; i++) {
      const id = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1000)).join();
      let k = push.get(id);
      if (k === undefined) push.set(id, (k = between(1 - rough, 1 + rough * 0.4)));
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
    }
    geo.computeVertexNormals();
    geos.push(geo);
    return geo;
  };

  const group = new THREE.Group();
  scene.add(group);
  const v = new THREE.Vector3();

  const kind = (cluster: number, n: number, shapes: THREE.BufferGeometry[], size: [number, number], radius: number, depth: [number, number], flat = new THREE.Vector3(1, 1, 1)): Kind => {
    const f = (k = 1) => new Float32Array(n * k);
    const k: Kind = { meshes: [], n, cluster, ring: f(3), home: f(3), axis: f(3), phase: f(), delay: f(), size: f(), flat };
    const tint = new THREE.Color();
    for (const geo of shapes) {
      const im = new THREE.InstancedMesh(geo, rubber, Math.ceil(n / shapes.length));
      im.frustumCulled = false;
      k.meshes.push(im);
      group.add(im);
    }
    for (let i = 0; i < n; i++) {
      // on the tyre: around the ring, and around its rounded cross-section
      const a = rnd() * Math.PI * 2;
      const b = rnd() * Math.PI * 2;
      const d = between(depth[0], depth[1]);
      const r = 1 + Math.cos(b) * 0.27 * d;
      v.set(Math.cos(a) * r, Math.sin(a) * r, Math.sin(b) * 0.3 * d).toArray(k.ring, i * 3);
      // in the cluster: spread evenly through a ball
      v.set(between(-1, 1), between(-1, 1), between(-1, 1)).normalize().multiplyScalar(radius * Math.cbrt(rnd())).toArray(k.home, i * 3);
      v.set(between(-1, 1), between(-1, 1), between(-1, 1)).normalize().toArray(k.axis, i * 3);
      k.phase[i] = rnd() * Math.PI * 2;
      k.delay[i] = rnd() * STAGGER;
      k.size[i] = between(size[0], size[1]);
      k.meshes[i % shapes.length].setColorAt(Math.floor(i / shapes.length), tint.setScalar(between(0.7, 1.5)));
    }
    return k;
  };

  const kinds = [
    kind(0, 1500, [lump(0, 0.35)], [0.009, 0.02], 0.46, [0.95, 1.12]),
    kind(1, 520, [lump(0, 0.4), lump(1, 0.3)], [0.03, 0.05], 0.46, [0.9, 1.05]),
    kind(2, 84, [lump(1, 0.3), lump(1, 0.35), lump(1, 0.4)], [0.09, 0.15], 0.5, [0.8, 0.95], new THREE.Vector3(1, 0.5, 0.8)),
  ];

  // steel: arcs of the tyre's own wire, which spring out into a loose tangle
  const wires = Array.from({ length: 16 }, () => {
    const span = between(1.4, 3);
    const wave = between(0.02, 0.06);
    const pts = Array.from({ length: 26 }, (_, i) => {
      const a = (i / 25 - 0.5) * span;
      return new THREE.Vector3(Math.cos(a) - 0.8, Math.sin(a), Math.sin(i * 0.9) * wave);
    });
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, between(0.009, 0.015), 7);
    geos.push(geo);
    const mesh = new THREE.Mesh(geo, steel);
    group.add(mesh);
    return {
      mesh,
      angle: rnd() * Math.PI * 2,
      z: between(-0.16, 0.16),
      delay: rnd() * STAGGER,
      home: new THREE.Vector3(between(-0.2, 0.2), between(-0.2, 0.2), between(-0.2, 0.2)),
      turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3)),
    };
  });

  // the body under the pieces, so the whole tyre reads as solid; it fades as they leave
  const bodyGeo = new THREE.TorusGeometry(1, 0.25, 24, 96);
  geos.push(bodyGeo);
  const body = new THREE.Mesh(bodyGeo, core);
  group.add(body);

  const plane = new THREE.PlaneGeometry(1, 1);
  geos.push(plane);
  const shadows = Array.from({ length: 4 }, () => {
    const m = new THREE.Mesh(plane, shadowMat);
    m.renderOrder = -1;
    group.add(m);
    return m;
  });

  /* ---------- layout ---------- */
  const centres = Array.from({ length: 4 }, () => new THREE.Vector3());
  let unit = 1; // size of the tyre and of the clusters on this screen
  let ready = false;

  /* ---------- motion ---------- */
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let target = 0;
  let cur = 0;
  let time = 0;
  let last = 0;
  let raf = 0;
  let visible = false;

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qRing = new THREE.Quaternion();
  const qTurn = new THREE.Quaternion();
  const none = new THREE.Quaternion();
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  const axis = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0.62, 0));
  const zAxis = new THREE.Vector3(0, 0, 1);
  const yAxis = new THREE.Vector3(0, 1, 0);
  const turns = Array.from({ length: 4 }, () => new THREE.Quaternion());

  const render = () => {
    const apart = clamp((cur - BREAK[0]) / (BREAK[1] - BREAK[0]));
    const gone = (delay: number) => smooth(clamp((apart - delay) / (1 - STAGGER)));
    const spin = -(cur * 5 + time * 0.25);
    qRing.copy(tilt).multiply(q.setFromAxisAngle(zAxis, spin));
    const bob = (c: number) => Math.sin(time * 0.7 + c * 1.7) * 0.05;
    turns.forEach((t, c) => t.setFromAxisAngle(yAxis, (c % 2 ? -1 : 1) * (cur * 3 + time * 0.22)));

    for (const k of kinds) {
      const c = centres[k.cluster];
      const lift = bob(k.cluster);
      for (let i = 0; i < k.n; i++) {
        const t = gone(k.delay[i]);
        from.fromArray(k.ring, i * 3).applyQuaternion(qRing);
        axis.fromArray(k.axis, i * 3);
        to.fromArray(k.home, i * 3).applyQuaternion(turns[k.cluster]);
        to.y += lift;
        // thrown a little outwards on the way
        from.lerp(to, t).addScaledVector(axis, Math.sin(Math.PI * t) * 0.35).multiplyScalar(unit).addScaledVector(c, t);
        q.setFromAxisAngle(axis, k.phase[i] + t * 5 + time * 0.35 * t);
        q.premultiply(qTurn.copy(qRing).slerp(none, t));
        m4.compose(from, q, scale.copy(k.flat).multiplyScalar(k.size[i] * unit));
        k.meshes[i % k.meshes.length].setMatrixAt(Math.floor(i / k.meshes.length), m4);
      }
      for (const im of k.meshes) im.instanceMatrix.needsUpdate = true;
    }

    for (const w of wires) {
      const t = gone(w.delay);
      qTurn.setFromAxisAngle(zAxis, w.angle).premultiply(qRing);
      from.set(0.8, 0, w.z).applyQuaternion(qTurn);
      to.copy(w.home).applyQuaternion(turns[3]);
      to.y += bob(3);
      w.mesh.position.copy(from).lerp(to, t).multiplyScalar(unit).addScaledVector(centres[3], t);
      w.mesh.quaternion.copy(qTurn).slerp(q.copy(turns[3]).multiply(w.turn), t);
      w.mesh.scale.setScalar(unit * (1 - 0.45 * t));
    }

    body.quaternion.copy(qRing);
    body.scale.setScalar(unit * (1 - 0.12 * apart));
    core.opacity = 1 - clamp(apart * 2.6);
    body.visible = core.opacity > 0;

    shadows.forEach((s, c) => {
      const t = smooth(apart);
      s.position.set(centres[c].x * t, -1.45 * unit * (1 - t) + (centres[c].y - 0.82 * unit) * t, -0.6);
      s.scale.set((2.2 - 0.95 * t) * unit, (0.3 - 0.1 * t) * unit, 1);
    });
    shadowMat.opacity = 0.16 + 0.34 * apart; // the four lie on top of each other under the whole tyre
    renderer.render(scene, camera);
  };

  const frame = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    cur += (target - cur) * (1 - Math.exp(-dt * 6));
    render();
    raf = requestAnimationFrame(frame);
  };
  const run = () => {
    if (!ready) return;
    if (still) {
      cur = target;
      if (visible) render();
    } else if (visible && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!visible && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const half = HALF_H * camera.aspect; // half the width in view
    if (half > 1.9) {
      // side by side, the right-hand ones lower, clear of the text above them
      unit = Math.min(1.15, half / 2.9);
      [0.18, -0.22, 0.12, -0.3].forEach((y, i) => centres[i].set((i - 1.5) * half * 0.46, y, 0));
    } else {
      // tall screens: two by two
      unit = Math.min(1, half / 1.45);
      [0, 1, 2, 3].forEach((i) => centres[i].set((i % 2 ? 1 : -1) * half * 0.48, i < 2 ? 0.45 : -0.85, 0));
    }
    ready = true;
    render();
  };
  resize();

  return {
    setProgress(p) {
      target = clamp(p);
      if (still) run();
    },
    setVisible(on) {
      visible = on;
      run();
    },
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      kinds.forEach((k) => k.meshes.forEach((m) => m.dispose()));
      geos.forEach((x) => x.dispose());
      [rubber, core, steel, shadowMat].forEach((x) => x.dispose());
      shadowTex.dispose();
      env.dispose();
      pmrem.dispose();
      room.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

/** a soft round shadow, gone at its edge */
function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(7,11,32,0.6)");
  g.addColorStop(0.5, "rgba(7,11,32,0.2)");
  g.addColorStop(1, "rgba(7,11,32,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
