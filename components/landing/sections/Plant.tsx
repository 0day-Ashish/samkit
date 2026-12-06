"use client";

import { useRef } from "react";
import { applications, BRAND, closer, location, map, plan } from "../content";
import { u } from "../scroll";
import { Counter, Dot, Icon, Lines, Panel, Ph, Segments, useHeaderTheme, useScene } from "../ui";

const vh = () => window.innerHeight;

/* helper: crossfade-in content block i, fade-out block i-1 */
function swap(tl: gsap.core.Timeline, q: (s: string) => Element[], sel: string, i: number, at: number, d = 0.06) {
  if (i > 0) tl.to(q(`${sel}[data-i='${i - 1}']`), { autoAlpha: 0, y: () => -24 * u(), duration: d }, at);
  tl.fromTo(q(`${sel}[data-i='${i}']`), { autoAlpha: 0, y: () => 24 * u() }, { autoAlpha: 1, y: 0, duration: d }, at + d * 0.8);
}

function counterTo(tl: gsap.core.Timeline, q: (s: string) => Element[], scope: string, i: number, at: number) {
  tl.to(q(`${scope} .counter__cur`), { yPercent: -100 * i, duration: 0.05, ease: "power2.inOut" }, at);
}

/* =========================================================================
   LOCATION → "Our plant": panel rises, then morphs into the slide card
   ========================================================================= */

export function Location() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  const n = location.cards.length;

  useScene(
    ref,
    (tl, q) => {
      tl.fromTo(q(".loc__bg0"), { scale: 1.2 }, { scale: 1, duration: 0.14 }, 0)
        .fromTo(q(".loc__panel"), { y: () => vh() }, { y: 0, duration: 0.11, ease: "power2.out" }, 0.02)
        .fromTo(q(".loc__intro > *"), { autoAlpha: 0, y: () => 30 * u() }, { autoAlpha: 1, y: 0, duration: 0.06, stagger: 0.01 }, 0.08)
        // morph into card
        .to(q(".loc__intro > *"), { autoAlpha: 0, duration: 0.04 }, 0.21)
        .fromTo(
          q(".loc__panel"),
          { left: () => 20 * u(), top: () => 0.4 * vh(), "--tab": () => `${928 * u()}px` },
          // phones: the card takes the full width instead of the right-hand column
          {
            left: () => (window.innerWidth < 768 ? 20 : 730) * u(),
            top: () => (window.innerWidth < 768 ? 0.3 : 0.267) * vh(),
            "--tab": () => `${(window.innerWidth < 768 ? 360 : 452) * u()}px`,
            duration: 0.1,
            ease: "power2.inOut",
          },
          0.22,
        )
        .fromTo(q(".loc__slide[data-i='0']"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.1, ease: "power2.inOut" }, 0.22)
        .fromTo(q(".loc__slide[data-i='0'] .ph"), { scale: 1.25 }, { scale: 1, duration: 0.2 }, 0.22)
        .fromTo(q(".loc__cardui"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, 0.3);
      swap(tl, q, ".loc__c", 0, 0.29);
      tl.fromTo(q(".loc__panel .segments__fill[data-seg='0']"), { scaleX: 0 }, { scaleX: 1, duration: 0.2 }, 0.32);
      for (let i = 1; i < n; i++) {
        const at = 0.3 + i * 0.22;
        tl.fromTo(q(`.loc__slide[data-i='${i}']`), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.09, ease: "power2.inOut" }, at)
          .fromTo(q(`.loc__slide[data-i='${i}'] .ph`), { scale: 1.25 }, { scale: 1, duration: 0.2 }, at);
        swap(tl, q, ".loc__c", i, at);
        counterTo(tl, q, ".loc__panel", i, at + 0.03);
        tl.fromTo(q(`.loc__panel .segments__fill[data-seg='${i}']`), { scaleX: 0 }, { scaleX: 1, duration: 0.16 }, at + 0.04);
      }
    },
    [0.15, 0.4, 0.62, 0.84],
  );

  return (
    <section className="loc scene under" ref={ref} id="plant" data-theme="dark">
      <div className="scene__sticky">
        <Ph pic={location.image} className="loc__bg0 fill" />
        {location.cards.map((c, i) => (
          <div className="loc__slide fill" data-i={i} key={i}>
            <Ph pic={c.image} className="fill" />
          </div>
        ))}
        <Panel side="right" tab="928px" step="calc(var(--u) * 80)" className="loc__panel">
          <div className="loc__intro">
            <h2 className="t-h1 loc__title">{location.title}</h2>
            <Dot n={location.num} className="loc__dot" />
            <p className="t-small t-grey loc__kicker">
              <Lines lines={location.kicker} />
            </p>
            <p className="t-small loc__body">{location.body}</p>
          </div>
          <div className="loc__cardui">
            {location.cards.map((c, i) => (
              <div className="loc__c" data-i={i} key={i}>
                <p className="t-text loc__ctitle">
                  <Lines lines={c.title} />
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.product} alt={c.title.join(" ")} className="loc__product" draggable={false} decoding="async" />
                <p className="t-small t-grey loc__ctext">{c.text}</p>
              </div>
            ))}
            <Segments n={n} className="loc__seg" />
            <Counter n={n} className="loc__cnt" />
          </div>
        </Panel>
      </div>
    </section>
  );
}

/* =========================================================================
   CLOSER THAN YOU THINK — white panel over a motion image
   ========================================================================= */

export function Closer() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useScene(
    ref,
    (tl, q) => {
      tl.fromTo(q(".closer__bg"), { scale: 1.25 }, { scale: 1, duration: 1 }, 0)
        .fromTo(q(".closer__panel"), { y: () => vh() * 0.75 }, { y: 0, duration: 0.4, ease: "power2.out" }, 0.0)
        .fromTo(q(".closer__line"), { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.14, stagger: 0.04, ease: "power2.out" }, 0.22)
        .fromTo(q(".closer__label"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.25);
    },
    [0.6],
  );
  const words = closer.text.split(" ");
  const lines: string[] = [];
  for (let i = 0; i < words.length; i += 8) lines.push(words.slice(i, i + 8).join(" "));
  return (
    <section className="closer scene under" ref={ref} data-theme="dark">
      <div className="scene__sticky">
        <Ph pic={closer.image} className="closer__bg fill" />
        <Panel side="left" tab="calc(var(--u) * 710)" step="calc(var(--u) * 56)" theme="light" className="closer__panel">
          <p className="t-small t-grey closer__label">
            <Lines lines={closer.label} />
          </p>
          <p className="t-h3 closer__text">
            <span className="closer__mask">
              <span className="closer__line t-grey closer__lead">{closer.lead}</span>
            </span>
            {lines.map((l, i) => (
              <span className="closer__mask" key={i}>
                <span className="closer__line">{l}</span>
              </span>
            ))}
          </p>
        </Panel>
      </div>
    </section>
  );
}

/* =========================================================================
   LOGISTICS MAP — route lines draw on scroll, counter card
   ========================================================================= */

// a hand-placed street grid in a 1440×900 viewBox
const ROADS = [
  "M-20 120 C 200 160, 420 90, 640 140 S 1100 220, 1460 160",
  "M-20 420 C 240 380, 420 460, 700 400 S 1180 330, 1460 380",
  "M-20 760 C 260 700, 520 820, 820 740 S 1240 700, 1460 770",
  "M180 -20 C 220 200, 140 420, 220 620 S 260 860, 240 920",
  "M520 -20 C 560 180, 480 360, 560 560 S 600 820, 540 920",
  "M940 -20 C 900 180, 980 380, 920 560 S 960 800, 1000 920",
  "M1260 -20 C 1220 200, 1300 420, 1240 640 S 1280 820, 1300 920",
  "M0 260 L 300 300 L 520 250 L 760 300 L 1040 240 L 1460 280",
  "M0 600 L 280 560 L 600 620 L 900 560 L 1180 600 L 1460 560",
  "M380 0 L 420 300 L 380 560 L 420 900",
  "M1120 0 L 1080 260 L 1140 520 L 1100 900",
  "M640 160 L 700 300 L 860 368 L 1020 470",
  "M100 900 L 360 700 L 600 640",
  "M1440 60 L 1200 200 L 1000 240",
];
const MINOR = Array.from({ length: 46 }).map((_, i) => {
  const x = (i * 197) % 1440;
  const y = (i * 131) % 900;
  const dx = ((i * 53) % 160) - 80;
  const dy = ((i * 37) % 160) - 80;
  return `M${x} ${y} l ${dx} ${dy} l ${dy * 0.6} ${-dx * 0.6}`;
});
const BADGE = { x: 782, y: 342, w: 154, h: 52 };
const ROUTES = [
  "M859 394 L 870 420 L 900 440 L 1060 600 L 1130 700 L 1132 760 L 1150 780",
  "M859 394 L 840 420 L 980 380 L 1120 300 L 1280 240 L 1440 200",
];
const PINS = [
  { x: 1150, y: 780, i: "plane" },
  { x: 610, y: 560, i: "leaf" },
  { x: 735, y: 430, i: "car" },
  { x: 1330, y: 590, i: "truck" },
  { x: 1430, y: 430, i: "cube" },
  { x: 1290, y: 360, i: "cube" },
];

export function MapScene() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useScene(
    ref,
    (tl, q) => {
      tl.fromTo(q(".map__svg"), { scale: 1.15, xPercent: 2 }, { scale: 1, xPercent: -2, duration: 1 }, 0)
        .fromTo(q(".map__card"), { y: () => vh() * 0.7 }, { y: 0, duration: 0.14, ease: "power2.out" }, 0)
        .fromTo(q(".map__route[data-i='0']"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3 }, 0.08)
        .fromTo(q(".map__pin"), { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.06, stagger: 0.02, transformOrigin: "50% 50%" }, 0.06);
      swap(tl, q, ".map__v", 0, 0.08);
      tl.fromTo(q(".map__card .segments__fill[data-seg='0']"), { scaleX: 0 }, { scaleX: 1, duration: 0.3 }, 0.12)
        .to(q(".map__route[data-i='0']"), { opacity: 0.15, duration: 0.08 }, 0.52)
        .fromTo(q(".map__route[data-i='1']"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3 }, 0.55);
      swap(tl, q, ".map__v", 1, 0.52);
      counterTo(tl, q, ".map__card", 1, 0.54);
      tl.fromTo(q(".map__card .segments__fill[data-seg='1']"), { scaleX: 0 }, { scaleX: 1, duration: 0.3 }, 0.56);
    },
    [0.42, 0.9],
  );
  return (
    <section className="map scene under" ref={ref} data-theme="dark">
      <div className="scene__sticky">
        <svg className="map__svg fill" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
          {MINOR.map((d, i) => (
            <path key={`m${i}`} d={d} className="map__minor" />
          ))}
          {ROADS.map((d, i) => (
            <path key={i} d={d} className="map__road" />
          ))}
          {ROUTES.map((d, i) => (
            <path key={`r${i}`} d={d} className="map__route" data-i={i} pathLength={1} />
          ))}
          {PINS.map((p, i) => (
            <g key={`p${i}`} className="map__pin" transform={`translate(${p.x} ${p.y})`}>
              <circle r="12" />
              <foreignObject x="-7" y="-7" width="14" height="14">
                <Icon name={p.i} className="map__pinicon" />
              </foreignObject>
            </g>
          ))}
          <g className="map__badge">
            <rect x={BADGE.x} y={BADGE.y} width={BADGE.w} height={BADGE.h - 18} />
            <text x={BADGE.x + BADGE.w / 2} y={BADGE.y + 23} textAnchor="middle">
              {BRAND}
            </text>
            <path d={`M${BADGE.x + BADGE.w / 2 - 6} ${BADGE.y + 34} L ${BADGE.x + BADGE.w / 2} ${BADGE.y + 42} L ${BADGE.x + BADGE.w / 2 + 6} ${BADGE.y + 34}`} />
          </g>
        </svg>
        <Panel side="left" tab="calc(var(--u) * 216)" step="calc(var(--u) * 60)" theme="light" className="map__card">
          {map.items.map((it, i) => (
            <div className="map__v" data-i={i} key={i}>
              <span className="t-h1 map__num">{it.value}</span>
              <span className="t-small map__unit">
                <Lines lines={it.unit} />
              </span>
              <span className="t-text map__label">{it.label}</span>
            </div>
          ))}
          <Segments n={map.items.length} className="map__seg" />
          <Counter n={map.items.length} className="map__cnt" />
        </Panel>
      </div>
    </section>
  );
}

/* =========================================================================
   APPLICATIONS (environment) — slides behind a navy card
   ========================================================================= */

export function Applications() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  const n = applications.slides.length;
  useScene(
    ref,
    (tl, q) => {
      tl.fromTo(q(".app__slide[data-i='0'] .ph"), { scale: 1.2 }, { scale: 1, duration: 0.3 }, 0)
        .fromTo(q(".app__card"), { y: () => vh() * 0.8 }, { y: 0, duration: 0.12, ease: "power2.out" }, 0.02);
      swap(tl, q, ".app__t", 0, 0.08);
      tl.fromTo(q(".app__card .segments__fill[data-seg='0']"), { scaleX: 0 }, { scaleX: 1, duration: 0.25 }, 0.1);
      for (let i = 1; i < n; i++) {
        const at = 0.06 + i * 0.32;
        tl.fromTo(q(`.app__slide[data-i='${i}']`), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.1, ease: "power2.inOut" }, at)
          .fromTo(q(`.app__slide[data-i='${i}'] .ph`), { scale: 1.25 }, { scale: 1, duration: 0.3 }, at);
        swap(tl, q, ".app__t", i, at);
        counterTo(tl, q, ".app__card", i, at + 0.03);
        tl.fromTo(q(`.app__card .segments__fill[data-seg='${i}']`), { scaleX: 0 }, { scaleX: 1, duration: 0.22 }, at + 0.04);
      }
    },
    [0.2, 0.52, 0.86],
  );
  return (
    <section className="app scene under" ref={ref} data-theme="dark">
      <div className="scene__sticky">
        {applications.slides.map((s, i) => (
          <div className="app__slide fill" data-i={i} key={i}>
            <Ph pic={s.image} className="fill" />
          </div>
        ))}
        <Panel side="right" tab="calc(var(--u) * 420)" step="calc(var(--u) * 26)" className="app__card">
          <p className="t-small t-grey app__label">
            <Lines lines={applications.label} />
          </p>
          <Segments n={n} className="app__seg" />
          <Counter n={n} className="app__cnt" />
        </Panel>
        <div className="app__texts">
          {applications.slides.map((s, i) => (
            <p className="t-small app__t" data-i={i} key={i}>
              {s.text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   PLANT LAYOUT (master plan) — model grows in, 3D card pops
   ========================================================================= */

export function Plan() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "light");
  useScene(
    ref,
    (tl, q) => {
      tl.fromTo(q(".plan__model"), { scale: 0.72, yPercent: 18, rotate: -4 }, { scale: 1, yPercent: 0, rotate: 0, duration: 0.55, ease: "power1.out" }, 0)
        .fromTo(q(".plan__head > *"), { autoAlpha: 0, y: () => 40 * u() }, { autoAlpha: 1, y: 0, duration: 0.12, stagger: 0.03 }, 0.02)
        .to(q(".plan__head"), { autoAlpha: 0, y: () => -80 * u(), duration: 0.14 }, 0.36)
        .fromTo(q(".plan__card"), { clipPath: "inset(50% 50% 50% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.12, ease: "power2.out" }, 0.48)
        .fromTo(q(".plan__card > *"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06, stagger: 0.02 }, 0.56)
        .to(q(".plan__model"), { scale: 1.06, duration: 0.45 }, 0.55);
    },
    [0.22, 0.7],
  );
  return (
    <section className="plan scene under" ref={ref} id="layout" data-theme="light">
      <div className="scene__sticky">
        <div className="plan__head">
          <p className="t-small plan__label">
            {plan.label} <Dot n={plan.num} className="dot--dark" />
          </p>
          <h2 className="t-h1 plan__title">
            <Lines lines={plan.title} />
          </h2>
        </div>
        <Ph pic={plan.model} className="plan__model" />
        <Panel side="right" tab="calc(var(--u) * 140)" step="calc(var(--u) * 26)" className="plan__card">
          <Icon name="cube" className="plan__icon" />
          <button className="btn-white plan__btn">{plan.button}</button>
        </Panel>
      </div>
    </section>
  );
}
