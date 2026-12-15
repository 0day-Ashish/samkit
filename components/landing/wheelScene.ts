/*
 * A tyre on an alloy rim, built from three.js primitives, that rolls along the ground as
 * setProgress() goes from 0 to 1: in from the left edge of its box, out past the right.
 * Loaded on demand by <Wheel> (Wheel.tsx), so three.js stays out of the first page load.
 * It renders only when the progress or the size changes.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const R = 1; // tyre radius: the scene's unit
const RIM = 0.66; // rim (bead seat) radius
const AZ = 0.42; // camera angle around the wheel (radians), so the tread shows as well as the face
const EL = 0.1; // and slightly above it
const FOV = 30;

export type WheelScene = { setProgress(p: number): void; resize(): void; dispose(): void };

export function createWheel(host: HTMLElement): WheelScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.75;

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 5);
  const back = new THREE.DirectionalLight(0x6f86ff, 3); // the site's blue, from behind
  back.position.set(-4, 2.5, -3);
  scene.add(key, back, new THREE.HemisphereLight(0x8ea2ff, 0x0b0f22, 0.5));

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

  /* ---------- materials ---------- */
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x141518, roughness: 0.8, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.7, side: THREE.DoubleSide });
  // gunmetal rather than silver, so the white statement over it stays readable
  const alloy = new THREE.MeshStandardMaterial({ color: 0x555d70, metalness: 1, roughness: 0.34, side: THREE.DoubleSide });
  const darkAlloy = new THREE.MeshStandardMaterial({ color: 0x2a3040, metalness: 1, roughness: 0.45, side: THREE.DoubleSide });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x6b7080, metalness: 0.9, roughness: 0.55, side: THREE.DoubleSide });
  const cavity = new THREE.MeshStandardMaterial({ color: 0x0a0d18, roughness: 0.95 });
  const cap = new THREE.MeshStandardMaterial({ color: 0x1b2350, metalness: 0.5, roughness: 0.3 });
  const mats: THREE.Material[] = [rubber, alloy, darkAlloy, rotorMat, cavity, cap];

  const geos: THREE.BufferGeometry[] = [];
  const g = <T extends THREE.BufferGeometry>(geo: T) => (geos.push(geo), geo);
  // three's cylinders stand on Y; the wheel's axle is Z (towards the camera)
  const toZ = <T extends THREE.BufferGeometry>(geo: T) => (geo.rotateX(Math.PI / 2), geo);

  const wheel = new THREE.Group(); // spins about its axle
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.z = z;
    wheel.add(m);
    return m;
  };

  /* ---------- tyre: a lathed cross-section, tread blocks, sidewall ribs ---------- */
  const profile = [
    [RIM, -0.17], [0.7, -0.215], [0.79, -0.236], [0.88, -0.232], [0.945, -0.212], [0.982, -0.175], [0.998, -0.12],
    [R, 0], [0.998, 0.12], [0.982, 0.175], [0.945, 0.212], [0.88, 0.232], [0.79, 0.236], [0.7, 0.215], [RIM, 0.17],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  add(toZ(g(new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(80), 180))), rubber);

  const N = 60;
  const rows = [
    { z: -0.062, off: 0, len: 0.1, tilt: 0.28, r: 0.99 },
    { z: 0.062, off: 0.5, len: 0.1, tilt: -0.28, r: 0.99 },
    { z: -0.168, off: 0.25, len: 0.07, tilt: 0, r: 0.962 },
    { z: 0.168, off: 0.75, len: 0.07, tilt: 0, r: 0.962 },
  ];
  const tread = new THREE.InstancedMesh(g(new THREE.BoxGeometry(0.074, 0.05, 1)), rubber, N * rows.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qt = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const yAxis = new THREE.Vector3(0, 1, 0);
  let k = 0;
  for (const row of rows) {
    for (let i = 0; i < N; i++) {
      const a = ((i + row.off) / N) * Math.PI * 2;
      // the box's Y points out from the axle, its X along the tread, its Z across it
      q.setFromAxisAngle(zAxis, a - Math.PI / 2).multiply(qt.setFromAxisAngle(yAxis, row.tilt));
      m4.compose(new THREE.Vector3(Math.cos(a) * row.r, Math.sin(a) * row.r, row.z), q, new THREE.Vector3(1, 1, row.len));
      tread.setMatrixAt(k++, m4);
    }
  }
  wheel.add(tread);

  for (const [r, z] of [[0.93, 0.219], [0.74, 0.232]]) {
    const rib = g(new THREE.TorusGeometry(r, 0.005, 8, 180));
    add(rib, rubber, z);
    add(rib, rubber, -z);
  }

  /* ---------- rim ---------- */
  add(toZ(g(new THREE.CylinderGeometry(RIM, RIM, 0.4, 96, 1, true))), darkAlloy);
  const lip = g(new THREE.TorusGeometry(RIM, 0.022, 16, 128));
  add(lip, alloy, 0.2);
  add(lip, alloy, -0.2);
  add(g(new THREE.RingGeometry(0.585, RIM + 0.005, 96)), alloy, 0.19);
  add(g(new THREE.CircleGeometry(RIM, 64)), cavity, -0.06); // the inside of the wheel, behind the spokes
  add(g(new THREE.RingGeometry(0.2, 0.5, 64)), rotorMat, 0); // brake disc

  // five twin spokes, tapering in to a hub set back from the face
  const spoke = new THREE.Shape();
  spoke.moveTo(0.15, -0.03);
  spoke.lineTo(0.6, -0.052);
  spoke.lineTo(0.6, 0.052);
  spoke.lineTo(0.15, 0.03);
  spoke.closePath();
  const spokeGeo = g(new THREE.ExtrudeGeometry(spoke, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 4 }));
  for (let s = 0; s < 10; s++) {
    const arm = new THREE.Group();
    arm.rotation.z = (Math.floor(s / 2) / 5) * Math.PI * 2 + (s % 2 ? 0.17 : -0.17);
    const m = new THREE.Mesh(spokeGeo, alloy);
    m.rotation.y = -0.12; // the outer end forward, at the face
    m.position.z = 0.085;
    arm.add(m);
    wheel.add(arm);
  }
  add(toZ(g(new THREE.CylinderGeometry(0.17, 0.19, 0.07, 64))), alloy, 0.115);
  add(toZ(g(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 48))), cap, 0.155);
  const nut = toZ(g(new THREE.CylinderGeometry(0.02, 0.02, 0.035, 6)));
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2 + Math.PI / 5;
    const m = add(nut, alloy, 0.155);
    m.position.x = Math.cos(a) * 0.12;
    m.position.y = Math.sin(a) * 0.12;
  }

  /* ---------- a soft shadow on the ground that travels with it ---------- */
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const grd = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,0.55)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(c);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  mats.push(shadowMat);
  const shadow = new THREE.Mesh(g(new THREE.PlaneGeometry(2.8, 0.9)), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -R - 0.04;

  const rig = new THREE.Group(); // the wheel and its shadow
  rig.add(wheel, shadow);
  scene.add(rig);

  /* ---------- framing ---------- */
  // the canvas holds just the wheel and slides across the host box; the wheel turns by exactly the
  // distance slid, so it reads as rolling while the camera keeps the same three-quarter view of it
  const canvas = renderer.domElement;
  canvas.style.position = "absolute";
  canvas.style.left = "0";
  canvas.style.top = "50%";
  canvas.style.willChange = "transform";
  let progress = 0;
  let size = 0; // canvas side, px
  let radius = 1; // wheel radius on screen, px
  let from = 0;
  let to = 0;

  const render = () => {
    const cx = from + (to - from) * progress; // wheel centre, px from the host's left
    canvas.style.transform = `translate3d(${(cx - size / 2).toFixed(1)}px, -50%, 0)`;
    wheel.rotation.z = -cx / radius; // rolling, not sliding: one radian per radius travelled
    renderer.render(scene, camera);
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    // the wheel spans 72% of the box's height, or 80% of its width on a narrow box
    const d = Math.min(0.72 * h, 0.8 * w);
    radius = d / 2;
    size = Math.round(d * 1.45);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    camera.aspect = 1;
    const dist = (R * (size / d)) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.position.set(Math.sin(AZ) * Math.cos(EL) * dist, Math.sin(EL) * dist, Math.cos(AZ) * Math.cos(EL) * dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    // from just past the left edge to just past the right
    from = -0.62 * d;
    to = w + 0.62 * d;
    render();
  };
  resize();

  return {
    setProgress(p) {
      const next = Math.min(1, Math.max(0, p));
      if (next === progress) return;
      progress = next;
      render();
    },
    resize,
    dispose() {
      geos.forEach((x) => x.dispose());
      mats.forEach((x) => x.dispose());
      tread.dispose();
      shadowTex.dispose();
      env.dispose();
      pmrem.dispose();
      room.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
