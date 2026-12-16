/*
 * A car wheel (tyre, alloy rim, brake disc and caliper) built from three.js primitives and
 * canvas-drawn textures. As setProgress() goes from 0 to 1 it rolls in from the left of its box,
 * eases to a stop with a slight rock back, rests while the statement scrolls over it, backs up a
 * touch and rolls out past the right. It trails the scroll a little, so it has some weight.
 * Loaded on demand by <Wheel> (Wheel.tsx), so three.js stays out of the first page load.
 * It renders only while it moves or when its box changes size.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const R = 1; // tyre radius: the scene's unit
const AZ = 0.36; // camera angle around the wheel (radians), so the tread shows as well as the face
const EL = 0.07; // and a little above it
const FOV = 28;

// the path, in fractions of the scroll range: rolling in until IN, at rest until OUT, then rolling out
const IN = 0.34;
const OUT = 0.6;
const easeOutBack = (t: number, c: number) => 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
const pullAway = (t: number, c: number) => (c + 1) * t ** 2 - c * t; // dips below 0 first: a small back-up

export type WheelScene = { setProgress(p: number): void; resize(): void; dispose(): void };

export function createWheel(host: HTMLElement): WheelScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; // the spokes shade the barrel, disc and caliper behind them
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.5;

  // neutral studio light: a warm key from the upper left, a cool rim from behind that traces the
  // tyre's edge against the dark page, and a faint fill
  const key = new THREE.DirectionalLight(0xfff3e6, 2.6);
  key.position.set(-2.6, 4, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 0.5, far: 15 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.012;
  const rimLight = new THREE.DirectionalLight(0xe2e8ff, 3.4);
  rimLight.position.set(3.6, 2.6, -4);
  const fill = new THREE.DirectionalLight(0xc8d0e6, 0.45);
  fill.position.set(4, -1, 3);
  scene.add(key, rimLight, fill, new THREE.HemisphereLight(0xb8c2dc, 0x07080b, 0.3));

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

  /* ---------- textures ---------- */
  const sidewallBump = sidewallTexture();
  const discGrain = discTexture();

  /* ---------- materials ---------- */
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x0d0e10, roughness: 0.9, sheen: 0.3, sheenRoughness: 0.75, sheenColor: 0x2a2e36 });
  const sidewall = new THREE.MeshPhysicalMaterial({
    color: 0x0c0d0f,
    roughness: 0.8,
    sheen: 0.28,
    sheenRoughness: 0.7,
    sheenColor: 0x2c3038,
    bumpMap: sidewallBump,
    bumpScale: 1.6,
    side: THREE.DoubleSide,
  });
  // gloss graphite under a clear coat, with a thin diamond-cut lip
  const alloy = new THREE.MeshPhysicalMaterial({ color: 0x22252c, metalness: 0.9, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.08 });
  const machined = new THREE.MeshStandardMaterial({ color: 0x8a909a, metalness: 1, roughness: 0.24 });
  const barrel = new THREE.MeshStandardMaterial({ color: 0x17191e, metalness: 0.8, roughness: 0.55, side: THREE.DoubleSide });
  const nutMat = new THREE.MeshStandardMaterial({ color: 0x737a85, metalness: 1, roughness: 0.25 });
  const capMat = new THREE.MeshPhysicalMaterial({ color: 0x14161b, metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
  const discMat = new THREE.MeshStandardMaterial({ color: 0x4c4f55, metalness: 0.95, roughness: 0.5, roughnessMap: discGrain });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x24262a, metalness: 0.6, roughness: 0.6, side: THREE.DoubleSide });
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x030304, roughness: 1 });
  const caliperMat = new THREE.MeshPhysicalMaterial({ color: 0x2c3242, metalness: 0.3, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const cavity = new THREE.MeshStandardMaterial({ color: 0x040506, roughness: 1 });
  const mats: THREE.Material[] = [rubber, sidewall, alloy, machined, barrel, nutMat, capMat, discMat, hatMat, holeMat, caliperMat, cavity];

  const geos: THREE.BufferGeometry[] = [];
  const g = <T extends THREE.BufferGeometry>(geo: T) => (geos.push(geo), geo);
  // three's cylinders stand on Y; the wheel's axle is Z (towards the camera)
  const toZ = <T extends THREE.BufferGeometry>(geo: T) => (geo.rotateX(Math.PI / 2), geo);
  // a lathe from [radius, z] pairs; the side that faces out depends on the order they run in
  const lathe = (pts: number[][], segs = 160, smooth = 0) => {
    const v = pts.map(([r, z]) => new THREE.Vector2(r, z));
    return toZ(g(new THREE.LatheGeometry(smooth ? new THREE.SplineCurve(v).getSpacedPoints(smooth) : v, segs)));
  };

  const wheel = new THREE.Group(); // spins about its axle
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, z = 0, parent: THREE.Object3D = wheel) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.z = z;
    parent.add(m);
    return m;
  };

  /* ---------- tyre ---------- */
  // sidewalls, from the shoulder down to the bead (the back one runs the other way, so both face out)
  const wall = [[0.965, 0.212], [0.945, 0.223], [0.91, 0.232], [0.86, 0.237], [0.8, 0.234], [0.755, 0.224], [0.725, 0.21], [0.705, 0.192], [0.665, 0.17]];
  add(lathe(wall, 200, 64), sidewall);
  add(lathe(wall.map(([r, z]) => [r, -z]).reverse(), 120, 40), sidewall);
  // the floor of the tread grooves, and a centre rib
  add(lathe([[0.965, -0.214], [0.975, -0.2], [0.976, -0.18], [0.976, 0.18], [0.975, 0.2], [0.965, 0.214]]), rubber);
  add(lathe([[0.976, -0.031], [0.995, -0.03], [1, -0.025], [1, 0.025], [0.995, 0.03], [0.976, 0.031]]), rubber);

  // tread blocks: a directional inner row each side of the rib, and square shoulder blocks
  const N = 56;
  const rows = [
    { z: 0.083, w: 0.082, d: 0.052, tilt: -0.3, top: 1, off: 0, r: 0.012 },
    { z: -0.083, w: 0.082, d: 0.052, tilt: 0.3, top: 1, off: 0, r: 0.012 },
    { z: 0.1755, w: 0.102, d: 0.079, tilt: 0, top: 0.996, off: 0.5, r: 0.022 },
    { z: -0.1755, w: 0.102, d: 0.079, tilt: 0, top: 0.996, off: 0.5, r: 0.022 },
  ];
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qt = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const yAxis = new THREE.Vector3(0, 1, 0);
  const one = new THREE.Vector3(1, 1, 1);
  const treads: THREE.InstancedMesh[] = [];
  for (const row of rows) {
    // the box: X along the tread, Y out from the axle (sunk into the groove floor), Z across
    const h = 0.07;
    const im = new THREE.InstancedMesh(g(new RoundedBoxGeometry(row.w, h, row.d, 2, row.r)), rubber, N);
    for (let i = 0; i < N; i++) {
      const a = ((i + row.off) / N) * Math.PI * 2;
      const rr = row.top - h / 2;
      q.setFromAxisAngle(zAxis, a - Math.PI / 2).multiply(qt.setFromAxisAngle(yAxis, row.tilt));
      m4.compose(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, row.z), q, one);
      im.setMatrixAt(i, m4);
    }
    wheel.add(im);
    treads.push(im);
  }

  /* ---------- rim ---------- */
  add(toZ(g(new THREE.CylinderGeometry(0.632, 0.632, 0.35, 96, 1, true))), barrel, -0.015);
  // the outer flange and lip, from the bead seat over the edge and in along the face
  add(lathe([[0.66, 0.165], [0.695, 0.17], [0.714, 0.185], [0.714, 0.2], [0.702, 0.21], [0.68, 0.212], [0.652, 0.206], [0.638, 0.192], [0.632, 0.16]], 160, 40), alloy);
  add(lathe([[0.699, 0.2113], [0.68, 0.2133], [0.656, 0.2077]], 160), machined);
  add(g(new THREE.CircleGeometry(0.632, 64)), cavity, -0.12); // the dark inside of the wheel arch, seen between the spokes

  // five pairs of slim spokes, joined at the hub and splaying apart to the rim, dished in towards the hub
  for (const side of [1, -1]) {
    const geo = g(spokeGeometry(side));
    for (let k = 0; k < 5; k++) {
      const m = new THREE.Mesh(geo, alloy);
      m.rotation.z = (k / 5) * Math.PI * 2;
      wheel.add(m);
    }
  }
  add(lathe([[0.205, 0.06], [0.205, 0.105], [0.19, 0.124], [0.14, 0.133], [0.092, 0.137], [0.085, 0.137]], 96, 24), alloy);
  add(lathe([[0.085, 0.137], [0.085, 0.15], [0.078, 0.158], [0.05, 0.162], [0, 0.163]], 96, 16), capMat);
  const nut = toZ(g(new THREE.CylinderGeometry(0.018, 0.02, 0.03, 6)));
  for (let k = 0; k < 5; k++) {
    const a = ((k + 0.5) / 5) * Math.PI * 2;
    const m = add(nut, nutMat, 0.148);
    m.position.x = Math.cos(a) * 0.115;
    m.position.y = Math.sin(a) * 0.115;
  }
  const valve = add(toZ(g(new THREE.CylinderGeometry(0.0075, 0.0075, 0.05, 12))), nutMat, 0.165);
  valve.position.set(Math.cos(0.63) * 0.62, Math.sin(0.63) * 0.62, 0.165);

  /* ---------- brake: a drilled disc that turns with the wheel, a caliper that doesn't ---------- */
  add(g(new THREE.RingGeometry(0.24, 0.53, 128, 1)), discMat, 0.012);
  add(toZ(g(new THREE.CylinderGeometry(0.53, 0.53, 0.032, 128, 1, true))), discMat, -0.004);
  add(toZ(g(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 64, 1, true))), hatMat, 0.04);
  add(g(new THREE.CircleGeometry(0.24, 64)), hatMat, 0.07);
  const holes = new THREE.InstancedMesh(g(new THREE.CircleGeometry(0.0105, 14)), holeMat, 54);
  for (let i = 0; i < 54; i++) {
    const row = i % 3;
    const a = ((Math.floor(i / 3) + row / 3) / 18) * Math.PI * 2;
    const r = 0.33 + row * 0.05;
    m4.makeTranslation(Math.cos(a) * r, Math.sin(a) * r, 0.0125);
    holes.setMatrixAt(i, m4);
  }
  wheel.add(holes);

  const rig = new THREE.Group(); // the wheel, its caliper and its shadow
  const cal = new THREE.Shape();
  // at about half past two, on the side the camera looks from
  cal.absarc(0, 0, 0.59, -0.05, 0.75, false);
  cal.absarc(0, 0, 0.41, 0.75, -0.05, true);
  cal.closePath();
  add(g(new THREE.ExtrudeGeometry(cal, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 4, curveSegments: 24 })), caliperMat, -0.03, rig);

  rig.add(wheel);
  rig.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true;
  });

  /* ---------- a soft shadow on the ground, a tight dark one where the tyre touches ---------- */
  const shadowTex = radialTexture();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.55 });
  const contactMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.95 });
  mats.push(shadowMat, contactMat);
  for (const [w, d, mat] of [[2.6, 0.9, shadowMat], [1.1, 0.34, contactMat]] as const) {
    const s = new THREE.Mesh(g(new THREE.PlaneGeometry(w, d)), mat);
    s.rotation.x = -Math.PI / 2;
    s.position.y = -R - 0.004;
    rig.add(s);
  }
  scene.add(rig);

  /* ---------- framing and motion ---------- */
  // the canvas holds just the wheel and slides across the host box; the wheel turns by exactly the
  // distance slid, so it reads as rolling while the camera keeps the same three-quarter view of it
  const canvas = renderer.domElement;
  canvas.style.position = "absolute";
  canvas.style.left = "0";
  canvas.style.top = "50%";
  canvas.style.willChange = "transform";
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let target = 0; // scroll progress, 0 to 1
  let cx = NaN; // wheel centre now, px from the host's left
  let w = 0; // host width, px
  let d = 0; // wheel diameter, px
  let size = 0; // canvas side, px
  let raf = 0;
  let last = 0;

  // where the wheel centre belongs at a given progress
  const place = (p: number) => {
    const from = -0.62 * d; // just out of sight on the left
    const to = w + 0.62 * d; // and on the right
    const rest = w < 1.6 * d ? w / 2 : 0.32 * w;
    if (p <= IN) return from + (rest - from) * easeOutBack(p / IN, 1); // slows, runs a little past, rolls back
    if (p < OUT) return rest;
    return rest + (to - rest) * pullAway((p - OUT) / (1 - OUT), 0.3); // backs up a touch, then pulls away
  };

  const render = () => {
    canvas.style.transform = `translate3d(${(cx - size / 2).toFixed(1)}px, -50%, 0)`;
    wheel.rotation.z = -cx / (d / 2); // rolling, not sliding: one radian per radius travelled
    renderer.render(scene, camera);
  };

  // ease towards where the scroll says it should be, so it carries a little momentum
  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const goal = place(target);
    cx += (goal - cx) * (1 - Math.exp(-dt * 6));
    if (Math.abs(goal - cx) < 0.25 || Math.abs(goal - cx) > 1.5 * w) cx = goal;
    render();
    if (cx !== goal) raf = requestAnimationFrame(frame);
    else last = 0;
  };

  const resize = () => {
    w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    // the wheel spans 72% of the box's height, or 80% of its width on a narrow box
    d = Math.min(0.72 * h, 0.8 * w);
    size = Math.round(d * 1.45);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    camera.aspect = 1;
    const dist = (R * (size / d)) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.position.set(Math.sin(AZ) * Math.cos(EL) * dist, Math.sin(EL) * dist, Math.cos(AZ) * Math.cos(EL) * dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    cx = place(target);
    render();
  };
  resize();

  return {
    setProgress(p) {
      target = Math.min(1, Math.max(0, p));
      if (!d) return;
      if (still || Number.isNaN(cx)) {
        cx = place(target);
        render();
      } else if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    },
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      geos.forEach((x) => x.dispose());
      mats.forEach((x) => x.dispose());
      treads.forEach((x) => x.dispose());
      holes.dispose();
      [sidewallBump, discGrain, shadowTex].forEach((x) => x.dispose());
      env.dispose();
      pmrem.dispose();
      room.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

/**
 * One spoke of a pair: a rounded bar that runs from the hub out to the rim, tapering wider towards
 * the rim, dished in towards the hub, and angled to `side` so the pair splays apart.
 */
function spokeGeometry(side: number): THREE.BufferGeometry {
  // cross-section: x across the spoke (-0.5 to 0.5), y through its depth (0 at the back, 1 at the face);
  // a flat face with softened edges, like a cast spoke
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0);
  s.lineTo(0.5, 0);
  s.lineTo(0.5, 0.72);
  s.quadraticCurveTo(0.5, 1, 0.3, 1);
  s.lineTo(-0.3, 1);
  s.quadraticCurveTo(-0.5, 1, -0.5, 0.72);
  s.closePath();
  const raw = new THREE.ExtrudeGeometry(s, { depth: 1, steps: 28, bevelEnabled: false, curveSegments: 8 });
  const p = raw.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getZ(i); // 0 at the hub, 1 at the rim
    const r = 0.17 + 0.475 * t;
    const width = 0.075 + 0.035 * t;
    const face = 0.12 + 0.076 * t ** 1.25;
    const depth = 0.075 - 0.015 * t;
    const a = side * (0.06 + 0.13 * t);
    const across = p.getX(i) * width;
    const z = face - (1 - p.getY(i)) * depth;
    p.setXYZ(i, r * Math.cos(a) - across * Math.sin(a), r * Math.sin(a) + across * Math.cos(a), z);
  }
  raw.deleteAttribute("normal");
  raw.deleteAttribute("uv");
  raw.clearGroups();
  const geo = mergeVertices(raw); // shared vertices, so the rounded face shades smoothly
  raw.dispose();
  geo.computeVertexNormals();
  return geo;
}

/**
 * The sidewall's moulding as a height map (lighter is raised): fine grain, serrations at the
 * shoulder, thin rings, generic size markings and a rim protector by the bead. The canvas runs
 * round the tyre across, and from the shoulder (top) to the bead (bottom) down.
 */
function sidewallTexture(): THREE.CanvasTexture {
  const W = 2048;
  const H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  const img = x.createImageData(W, H);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 118 + Math.random() * 20;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  x.fillStyle = "rgba(60,60,60,0.85)";
  for (let i = 0; i < W; i += 10) x.fillRect(i, 0, 3, 22);
  x.fillStyle = "#b8b8b8";
  x.fillRect(0, 30, W, 3);
  x.fillRect(0, 186, W, 3);
  const band = x.createLinearGradient(0, 205, 0, 245);
  band.addColorStop(0, "rgba(128,128,128,0)");
  band.addColorStop(0.5, "#cacaca");
  band.addColorStop(1, "rgba(128,128,128,0)");
  x.fillStyle = band;
  x.fillRect(0, 205, W, 40);
  // the band is about twice as long round the tyre as it is across, so letters are drawn narrow
  x.fillStyle = "#d4d4d4";
  x.textAlign = "center";
  x.textBaseline = "middle";
  const label = (text: string, u: number, y: number, px: number) => {
    x.save();
    x.translate(u * W, y);
    x.scale(0.5, 1);
    x.font = `700 ${px}px Arial, Helvetica, sans-serif`;
    x.fillText(text, 0, 0);
    x.restore();
  };
  for (const u of [0.12, 0.62]) label("225/45 R18 95W", u, 104, 58);
  for (const u of [0.37, 0.87]) {
    label("TUBELESS   RADIAL", u, 96, 32);
    label("MAX LOAD 690 KG", u, 140, 22);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  // the lathe runs the canvas mirrored and upside down on the front face; this turns it back
  t.repeat.set(-1, -1);
  t.offset.set(1, 1);
  t.anisotropy = 4;
  return t;
}

/** Concentric machining marks for the brake disc's roughness. */
function discTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d")!;
  x.fillStyle = "#8c8c8c";
  x.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) {
    const v = 90 + Math.floor(Math.random() * 110);
    x.strokeStyle = `rgba(${v},${v},${v},0.45)`;
    x.lineWidth = 0.5 + Math.random();
    x.beginPath();
    x.arc(S / 2, S / 2, 110 + Math.random() * 146, 0, Math.PI * 2);
    x.stroke();
  }
  return new THREE.CanvasTexture(c);
}

/** A soft round shadow, dark in the middle and gone at the edge. */
function radialTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const grd = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,0.8)");
  grd.addColorStop(0.5, "rgba(0,0,0,0.3)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = grd;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
