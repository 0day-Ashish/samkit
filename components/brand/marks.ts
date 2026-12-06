/**
 * Logo concepts for TWINTYRE CARBONLOOP — flat, single-colour SVG so they work
 * on bags, stamps, embroidery and a 16px favicon. Each returns plain SVG markup
 * (used inline on /brand and as the downloadable file).
 */

const f = (n: number) => Number(n.toFixed(2));
const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [f(cx + r * Math.cos(a)), f(cy + r * Math.sin(a))] as const;
};
const arc = (cx: number, cy: number, r: number, from: number, to: number) => {
  const [x0, y0] = pt(cx, cy, r, from);
  const [x1, y1] = pt(cx, cy, r, to);
  return `M${x0} ${y0} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};
/** slanted grooves cut into a ring's outer edge — reads as tyre tread, not gear teeth */
const tread = (cx: number, cy: number, rOut: number, depth: number, step: number, w: number, skip?: (deg: number) => boolean) => {
  let s = "";
  for (let d = 0; d < 360; d += step) {
    if (skip?.(d)) continue;
    const [x0, y0] = pt(cx, cy, rOut + 1, d);
    const [x1, y1] = pt(cx, cy, rOut - depth, d + 7);
    s += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#000" stroke-width="${w}" stroke-linecap="round"/>`;
  }
  return s;
};

const svg = (viewBox: string, body: string, title: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>`;

/* A — Twin Loop: two tyres linked like a chain = "twin" + "loop" in one shape */
function twinLoop(c: string) {
  const r = 32, sw = 10, g = 3.5;
  const A = [50, 50] as const, B = [100, 50] as const;
  const m1 = `<mask id="tl-m1" maskUnits="userSpaceOnUse" x="0" y="0" width="150" height="100"><rect width="150" height="100" fill="#fff"/>${tread(A[0], A[1], r + sw / 2, sw * 0.55, 12, 1.6)}<path d="${arc(B[0], B[1], r, 194, 243)}" stroke="#000" stroke-width="${sw + g * 2}" fill="none"/></mask>`;
  const m2 = `<mask id="tl-m2" maskUnits="userSpaceOnUse" x="0" y="0" width="150" height="100"><rect width="150" height="100" fill="#fff"/>${tread(B[0], B[1], r + sw / 2, sw * 0.55, 12, 1.6)}<path d="${arc(A[0], A[1], r, 14, 63)}" stroke="#000" stroke-width="${sw + g * 2}" fill="none"/></mask>`;
  return svg(
    "6 6 138 88",
    `<defs>${m1}${m2}</defs><circle cx="${A[0]}" cy="${A[1]}" r="${r}" fill="none" stroke="${c}" stroke-width="${sw}" mask="url(#tl-m1)"/><circle cx="${B[0]}" cy="${B[1]}" r="${r}" fill="none" stroke="${c}" stroke-width="${sw}" mask="url(#tl-m2)"/>`,
    "Twintyre Carbonloop — Twin Loop mark",
  );
}

/* ---------- Twin Loop: tyre-treatment variations ---------- */

type TreadStyle = "block" | "chevron" | "lug" | "sidewall" | "wheel" | "rib";

const ln = (cx: number, cy: number, r0: number, d0: number, r1: number, d1: number, w: number) => {
  const [x0, y0] = pt(cx, cy, r0, d0);
  const [x1, y1] = pt(cx, cy, r1, d1);
  return `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#000" stroke-width="${w}" stroke-linecap="round"/>`;
};
const groove = (cx: number, cy: number, r: number, w: number) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#000" stroke-width="${w}"/>`;

/** black cuts (mask) that carve the tread into one tyre band (rIn..rOut) */
function treadCuts(style: TreadStyle, cx: number, cy: number, r: number, sw: number) {
  const rIn = r - sw / 2, rOut = r + sw / 2;
  let s = "";
  switch (style) {
    case "block": // staggered shoulder blocks around a solid centre rib
      for (let d = 0; d < 360; d += 9) {
        s += ln(cx, cy, rOut + 1, d, r + 0.9, d + 1.5, 1.6);
        s += ln(cx, cy, rIn - 1, d + 4.5, r - 0.9, d + 3, 1.6);
      }
      break;
    case "chevron": // directional V tread
      for (let d = 0; d < 360; d += 10) {
        const [ax, ay] = pt(cx, cy, rOut + 1, d);
        const [bx, by] = pt(cx, cy, r, d + 6);
        const [qx, qy] = pt(cx, cy, rIn - 1, d);
        s += `<path d="M${ax} ${ay} L${bx} ${by} L${qx} ${qy}" fill="none" stroke="#000" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      }
      break;
    case "lug": // tractor-style slanted lugs, alternating from each shoulder
      for (let d = 0, i = 0; d < 360; d += 7.5, i++) {
        if (i % 2) s += ln(cx, cy, rOut + 1.5, d, r - 1.5, d + 6, 2.2);
        else s += ln(cx, cy, rIn - 1.5, d, r + 1.5, d + 6, 2.2);
      }
      break;
    case "rib": // truck tyre: wide shoulder blocks, a thin centre groove, fine sipes
      s += groove(cx, cy, r, 0.7);
      for (let d = 0; d < 360; d += 6) {
        s += ln(cx, cy, rOut + 1, d, r + 2.2, d, 1.3);
        s += ln(cx, cy, rIn - 1, d + 3, r - 2.2, d + 3, 1.3);
      }
      break;
    case "sidewall": // tread on the outside, smooth sidewall inside, split by a groove
      s += groove(cx, cy, r + 0.6, 1);
      for (let d = 0; d < 360; d += 8) s += ln(cx, cy, rOut + 1, d, r + 1.6, d + 5, 1.3);
      break;
    case "wheel": // block tread + a rim and hub inside
      for (let d = 0; d < 360; d += 9) {
        s += ln(cx, cy, rOut + 1, d, r + 0.9, d + 1.5, 1.6);
        s += ln(cx, cy, rIn - 1, d + 4.5, r - 0.9, d + 3, 1.6);
      }
      break;
  }
  return s;
}

function twinLoopVariant(style: TreadStyle, c: string) {
  const r = 32, sw = 12, g = 3;
  const A = [50, 50] as const, B = [100, 50] as const;
  const id = `tlv-${style}`;
  const box = `maskUnits="userSpaceOnUse" x="0" y="0" width="150" height="100"`;
  // each tyre: its tread, minus a gap where the other tyre passes over it (top: B over A, bottom: A over B)
  const m1 = `<mask id="${id}-1" ${box}><rect width="150" height="100" fill="#fff"/>${treadCuts(style, A[0], A[1], r, sw)}<path d="${arc(B[0], B[1], r, 192, 245)}" stroke="#000" stroke-width="${sw + g * 2}" fill="none"/></mask>`;
  const m2 = `<mask id="${id}-2" ${box}><rect width="150" height="100" fill="#fff"/>${treadCuts(style, B[0], B[1], r, sw)}<path d="${arc(A[0], A[1], r, 12, 65)}" stroke="#000" stroke-width="${sw + g * 2}" fill="none"/></mask>`;
  let inner = "";
  if (style === "sidewall" || style === "wheel") {
    // rims sit inside each tyre and pass behind both tread bands
    const cut = `<mask id="${id}-r" ${box}><rect width="150" height="100" fill="#fff"/>${groove(A[0], A[1], r, sw + g * 2)}${groove(B[0], B[1], r, sw + g * 2)}</mask>`;
    let rims = "";
    for (const [cx, cy] of [A, B]) {
      rims += `<circle cx="${cx}" cy="${cy}" r="20.5" fill="none" stroke="${c}" stroke-width="2.4"/>`;
      if (style === "wheel") {
        rims += `<circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="${c}" stroke-width="0.9"/><circle cx="${cx}" cy="${cy}" r="4.2" fill="${c}"/>`;
        for (let i = 0; i < 5; i++) {
          const [bx, by] = pt(cx, cy, 8.6, i * 72 - 90);
          rims += `<circle cx="${bx}" cy="${by}" r="1.4" fill="${c}"/>`;
        }
      }
    }
    inner = `<defs>${cut}</defs><g mask="url(#${id}-r)">${rims}</g>`;
  }
  return svg(
    "6 6 138 88",
    `<defs>${m1}${m2}</defs>${inner}<circle cx="${A[0]}" cy="${A[1]}" r="${r}" fill="none" stroke="${c}" stroke-width="${sw}" mask="url(#${id}-1)"/><circle cx="${B[0]}" cy="${B[1]}" r="${r}" fill="none" stroke="${c}" stroke-width="${sw}" mask="url(#${id}-2)"/>`,
    `Twintyre Carbonloop — Twin Loop (${style})`,
  );
}

export const twinLoopVariants: Mark[] = [
  { id: "tl-block", name: "Block tread", idea: "Staggered tread blocks on both shoulders around a solid centre, like a road tyre.", svg: (c) => twinLoopVariant("block", c), wide: true },
  { id: "tl-chevron", name: "Directional", idea: "V-shaped grooves pointing the way the tyre rolls. Adds forward motion.", svg: (c) => twinLoopVariant("chevron", c), wide: true },
  { id: "tl-rib", name: "Truck rib", idea: "Square shoulder blocks and a fine centre groove, like the commercial truck tyres the plant recycles.", svg: (c) => twinLoopVariant("rib", c), wide: true },
  { id: "tl-lug", name: "Tractor lug", idea: "Slanted tractor lugs alternating from each shoulder. The most rugged and industrial of the set.", svg: (c) => twinLoopVariant("lug", c), wide: true },
  { id: "tl-sidewall", name: "Tread + rim", idea: "Tread outside, smooth sidewall, and a rim ring inside. Unmistakably a tyre.", svg: (c) => twinLoopVariant("sidewall", c), wide: true },
  { id: "tl-wheel", name: "Full wheel", idea: "Block tread, rim, hub and bolts. The most detailed; best large, on signage and packaging.", svg: (c) => twinLoopVariant("wheel", c), wide: true },
];

/* B — Closed Loop: one tyre that turns back into itself — the recycling arrow */
function closedLoop(c: string) {
  const r = 31, sw = 12, from = -48, to = 228;
  const [ex, ey] = pt(50, 50, r, to);
  const a = (to * Math.PI) / 180;
  const tx = -Math.sin(a), ty = Math.cos(a); // direction of travel
  const nx = Math.cos(a), ny = Math.sin(a); // outward
  const tip = [f(ex + tx * 15), f(ey + ty * 15)];
  const w1 = [f(ex + nx * 14 - tx * 1), f(ey + ny * 14 - ty * 1)];
  const w2 = [f(ex - nx * 14 - tx * 1), f(ey - ny * 14 - ty * 1)];
  const m = `<mask id="cl-m" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/>${tread(50, 50, r + sw / 2, sw * 0.5, 12, 1.8, (d) => d > 205 && d < 330)}</mask>`;
  return svg(
    "4 4 92 92",
    `<defs>${m}</defs><g mask="url(#cl-m)"><path d="${arc(50, 50, r, from, to)}" fill="none" stroke="${c}" stroke-width="${sw}"/></g><path d="M${w1.join(" ")} L${tip.join(" ")} L${w2.join(" ")} Z" fill="${c}"/><circle cx="50" cy="50" r="7" fill="${c}"/>`,
    "Twintyre Carbonloop — Closed Loop mark",
  );
}

/* C — Tyre to Granule: a tread ring that breaks down into granules — the process itself */
function granule(c: string) {
  const r = 32, sw = 12;
  const m = `<mask id="gr-m" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/>${tread(50, 50, r + sw / 2, sw * 0.5, 12, 1.8)}</mask>`;
  let bits = "";
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const deg = -80 + t * 160; // top → right → bottom
    const s = 10.5 - t * 7.5;
    const jitter = [0, 2.5, -2, 3, -3, 4, -3.5, 5, -4, 6, -5][i];
    const [x, y] = pt(50, 50, r + jitter * t, deg);
    bits += `<rect x="${f(x - s / 2)}" y="${f(y - s / 2)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.18)}" transform="rotate(${(i * 37) % 90} ${x} ${y})" fill="${c}"/>`;
  }
  return svg(
    "4 4 92 92",
    `<defs>${m}</defs><path d="${arc(50, 50, r, 100, 262)}" fill="none" stroke="${c}" stroke-width="${sw}" mask="url(#gr-m)"/>${bits}`,
    "Twintyre Carbonloop — Granule mark",
  );
}

/* D — Twin C monogram: two concentric tyres forming a C (Carbonloop), a granule in the opening */
function twinC(c: string) {
  return svg(
    "6 6 88 88",
    `<path d="${arc(50, 50, 37, 42, 318)}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="butt"/><path d="${arc(50, 50, 20, 42, 318)}" fill="none" stroke="${c}" stroke-width="10"/><rect x="72" y="44" width="12" height="12" rx="2" transform="rotate(45 78 50)" fill="${c}"/>`,
    "Twintyre Carbonloop — Twin C monogram",
  );
}

export type Mark = { id: string; name: string; idea: string; svg: (color: string) => string; wide?: boolean };

export const marks: Mark[] = [
  {
    id: "twin-loop",
    name: "Twin Loop",
    idea: "Two tyres linked like a chain. “Twin” and “Loop” in a single shape, with slanted tread grooves on the outer edge.",
    svg: twinLoop,
    wide: true,
  },
  {
    id: "closed-loop",
    name: "Closed Loop",
    idea: "One tyre that turns back into itself: a recycling arrow drawn as a tyre. Reads instantly as recovery.",
    svg: closedLoop,
  },
  {
    id: "granule",
    name: "Tyre to Granule",
    idea: "A tread ring that breaks down into granules. It shows exactly what the plant does.",
    svg: granule,
  },
  {
    id: "twin-c",
    name: "Twin C",
    idea: "Two concentric tyres form a C for Carbonloop, with a granule in the opening. The strongest at favicon size.",
    svg: twinC,
  },
];

export const svgDataUrl = (markup: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
