"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import type { Pic } from "./content";
import { addWells, gsap, ScrollTrigger, settleOf } from "./scroll";

/* ---------- image / placeholder ---------- */

export function Ph({ pic, className = "", style, label = true }: { pic: Pic; className?: string; style?: CSSProperties; label?: boolean }) {
  return (
    <div className={`ph ph--${pic.tone ?? "dark"} ${className}`} style={style}>
      {pic.img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={pic.img} alt="" draggable={false} />
      ) : (
        label && <span className="ph__hint">{pic.hint}</span>
      )}
    </div>
  );
}

/* ---------- section number dot ---------- */

export function Dot({ n, className = "" }: { n: number | string; className?: string }) {
  return <span className={`dot ${className}`}>{n}</span>;
}

/* ---------- "bitten corner" notched panel ---------- */

export function Panel({
  side = "left",
  tab = "50%",
  step = "calc(var(--u) * 30)",
  theme = "dark",
  className = "",
  style,
  children,
  innerRef,
  fit,
}: {
  side?: "left" | "right";
  tab?: string;
  step?: string;
  theme?: "dark" | "light";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  innerRef?: RefObject<HTMLDivElement | null>;
  /** selector of a title inside the tab: the tab grows so the title always fits */
  fit?: string;
}) {
  const own = useRef<HTMLDivElement>(null);
  const ref = innerRef ?? own;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!fit || !el) return;
    const t = el.querySelector<HTMLElement>(fit);
    if (!t) return;
    const base = tab;
    const apply = () => {
      el.style.setProperty("--tab", base);
      const probe = document.createElement("div");
      probe.style.width = base;
      el.appendChild(probe);
      const basePx = probe.offsetWidth;
      probe.remove();
      // the title's width plus its inset from the box's edge, plus room for the number beside it
      const inset = parseFloat(getComputedStyle(t)[side === "right" ? "right" : "left"]) || 0;
      const need = t.offsetWidth + inset + 90 * (window.innerWidth / (window.innerWidth < 768 ? 720 : 1440));
      el.style.setProperty("--tab", `${Math.max(basePx, need)}px`);
    };
    apply();
    // only re-fit when the width changes (phones fire height-only resizes while scrolling)
    let w = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      apply();
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(apply);
    return () => window.removeEventListener("resize", onResize);
  }, [fit, tab, side, ref]);
  return (
    <div
      ref={ref}
      className={`panel panel--${side} panel--${theme} ${className}`}
      style={{ ["--tab" as string]: tab, ["--step" as string]: step, ...style }}
    >
      {children}
    </div>
  );
}

/* ---------- multiline helper ---------- */

export function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <span key={i}>
          {l}
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </>
  );
}

/* ---------- progress segments (1 / n) ---------- */

export function Segments({ n, className = "" }: { n: number; className?: string }) {
  return (
    <div className={`segments ${className}`}>
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className="segments__item">
          <i className="segments__fill" data-seg={i} />
        </span>
      ))}
    </div>
  );
}

export function Counter({ n, className = "" }: { n: number; className?: string }) {
  return (
    <div className={`counter ${className}`}>
      <span className="counter__cur">
        {Array.from({ length: n }).map((_, i) => (
          <b key={i} data-cnt={i}>
            {i + 1}
          </b>
        ))}
      </span>
      <span className="counter__total">{n}</span>
    </div>
  );
}

/* ---------- scrubbed, pinned scene timeline ---------- */

export function useScene(
  ref: RefObject<HTMLElement | null>,
  build: (tl: gsap.core.Timeline, q: (sel: string) => Element[]) => void,
  wells: number[] = [],
  opts: { start?: string; end?: string } = {},
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let undoWells: (() => void) | undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: opts.start ?? "top top", end: opts.end ?? "bottom bottom", scrub: true, invalidateOnRefresh: true },
      });
      build(tl, gsap.utils.selector(el));
      // pad the timeline to a 0..1 length so fractions map to scroll progress (0..settle on phones)
      const settle = settleOf(el);
      if (tl.duration() < settle) tl.to({}, { duration: settle - tl.duration() }, tl.duration());
      if (tl.scrollTrigger && wells.length) undoWells = addWells(tl.scrollTrigger, wells.map((w) => w / settle));
    }, el);
    return () => {
      undoWells?.();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Header colour follows whatever is under it. */
export function useHeaderTheme(ref: RefObject<HTMLElement | null>, theme: "dark" | "light", start = "top 26px", end = "bottom 26px") {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      onToggle: (self) => {
        if (!self.isActive) return;
        // past the hero the logo simply follows the header colour
        document.documentElement.dataset.header = theme;
        document.documentElement.dataset.logo = theme;
      },
    });
    return () => st.kill();
  }, [ref, theme, start, end]);
}

export function setHeader(theme: "dark" | "light") {
  document.documentElement.dataset.header = theme;
  document.documentElement.dataset.logo = theme;
}

/**
 * For sections whose stage mixes white backgrounds with navy panels and photo
 * layers: while the section is under the header, pick the header/logo colour
 * from whatever is actually under the logo. `dark` lists selectors that need
 * the light-on-dark header; anything else inside the section counts as white.
 */
export function useAutoHeader(ref: RefObject<HTMLElement | null>, dark: string[], light: string[] = []) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.dataset.autoHeader = "";
    const pick = (): "dark" | "light" | null => {
      const x = Math.min(220, window.innerWidth * 0.3);
      for (const e of document.elementsFromPoint(x, 30)) {
        if (e.closest(".brand, .header, .cookie, .cp")) continue; // fixed chrome
        if (!el.contains(e)) {
          // the next section is sliding over: if it picks its own colour, leave it to it; otherwise use its colour
          if (e.closest("[data-auto-header]")) return null;
          const t = e.closest<HTMLElement>("[data-theme]")?.dataset.theme;
          return t === "dark" || t === "light" ? t : null;
        }
        if (light.some((s) => e.closest(s))) return "light";
        if (dark.some((s) => e.closest(s))) return "dark";
        return "light";
      }
      return null;
    };
    const apply = () => {
      const t = pick();
      if (t && document.documentElement.dataset.logo !== t) setHeader(t);
    };
    // scenes ease toward the scroll position, so layers keep moving after the
    // last scroll event: re-check every few frames while the section is active
    let n = 0;
    const tick = () => {
      if (++n % 4 === 0) apply();
    };
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 30px",
      end: "bottom 30px",
      onUpdate: apply,
      onToggle: (s) => {
        if (s.isActive) {
          apply();
          gsap.ticker.add(tick);
        } else gsap.ticker.remove(tick);
      },
    });
    return () => {
      st.kill();
      gsap.ticker.remove(tick);
      delete el.dataset.autoHeader;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}

/* ---------- line icons (stroke art, replace freely) ---------- */

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };
  const lines = (n: number, x0: number, x1: number, y0: number, y1: number) =>
    Array.from({ length: n }).map((_, i) => {
      const x = x0 + ((x1 - x0) / (n - 1)) * i;
      return <line key={i} x1={x} x2={x} y1={y0} y2={y1} {...p} />;
    });
  const body: Record<string, ReactNode> = {
    tyre: (
      <>
        <circle cx="50" cy="50" r="40" {...p} />
        <circle cx="50" cy="50" r="22" {...p} />
        <circle cx="50" cy="50" r="6" {...p} />
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          const r = (v: number) => Math.round(v * 100) / 100;
          return <line key={i} x1={r(50 + Math.cos(a) * 32)} y1={r(50 + Math.sin(a) * 32)} x2={r(50 + Math.cos(a) * 40)} y2={r(50 + Math.sin(a) * 40)} {...p} />;
        })}
      </>
    ),
    stack: (
      <>
        {[20, 38, 56].map((y) => (
          <rect key={y} x="18" y={y} width="64" height="14" {...p} />
        ))}
        {lines(9, 24, 76, 74, 82)}
      </>
    ),
    rollers: (
      <>
        <circle cx="34" cy="38" r="16" {...p} />
        <circle cx="66" cy="62" r="16" {...p} />
        <path d="M10 22 L34 22 M34 78 L90 78" {...p} />
        {lines(7, 22, 46, 34, 42)}
      </>
    ),
    badge: (
      <>
        <circle cx="50" cy="40" r="22" {...p} />
        <path d="M38 58 L32 86 L50 76 L68 86 L62 58" {...p} />
        {lines(6, 40, 60, 32, 48)}
      </>
    ),
    headset: (
      <>
        <path d="M22 56 V48 a28 28 0 0 1 56 0 V56" {...p} />
        <rect x="18" y="52" width="12" height="22" {...p} />
        <rect x="70" y="52" width="12" height="22" {...p} />
        <path d="M76 74 Q76 86 56 86" {...p} />
        {lines(9, 34, 66, 40, 70)}
      </>
    ),
    car: (
      <>
        <path d="M12 64 L18 46 L34 36 H64 L80 46 L88 64 Z" {...p} />
        <circle cx="30" cy="66" r="9" {...p} />
        <circle cx="70" cy="66" r="9" {...p} />
      </>
    ),
    truck: (
      <>
        <rect x="10" y="30" width="52" height="34" {...p} />
        <path d="M62 40 H78 L90 52 V64 H62 Z" {...p} />
        <circle cx="26" cy="68" r="8" {...p} />
        <circle cx="74" cy="68" r="8" {...p} />
      </>
    ),
    bike: (
      <>
        <circle cx="24" cy="62" r="16" {...p} />
        <circle cx="76" cy="62" r="16" {...p} />
        <path d="M24 62 L44 38 H62 L76 62 M44 38 L52 62 H24" {...p} />
      </>
    ),
    tractor: (
      <>
        <circle cx="30" cy="60" r="20" {...p} />
        <circle cx="76" cy="68" r="12" {...p} />
        <path d="M30 40 V22 H58 L64 44 H86 V60" {...p} />
      </>
    ),
    mountain: (
      <>
        <path d="M8 80 L38 30 L56 58 L68 42 L92 80 Z" {...p} />
        {lines(8, 22, 78, 70, 78)}
      </>
    ),
    recycle: (
      <>
        <circle cx="50" cy="50" r="30" {...p} />
        <path d="M50 20 L58 12 M50 20 L58 28 M80 50 L88 42 M80 50 L72 42" {...p} />
        {lines(7, 36, 64, 44, 56)}
      </>
    ),
    plane: <path d="M50 10 L56 40 L88 56 V62 L56 54 L54 78 L64 86 V90 L50 86 L36 90 V86 L46 78 L44 54 L12 62 V56 L44 40 Z" {...p} />,
    cube: (
      <>
        <path d="M50 14 L84 32 V68 L50 86 L16 68 V32 Z M16 32 L50 50 L84 32 M50 50 V86" {...p} />
      </>
    ),
    leaf: (
      <>
        <path d="M20 80 Q20 20 80 20 Q80 80 20 80 Z M20 80 L64 36" {...p} />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 100 100" className={`icon ${className}`} aria-hidden>
      {body[name] ?? body.tyre}
    </svg>
  );
}

export function Plus() {
  return (
    <svg viewBox="0 0 12 12" className="plus" aria-hidden>
      <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Arrow({ dir = "right" }: { dir?: "left" | "right" | "down" | "up" }) {
  const r = dir === "left" ? 180 : dir === "down" ? 90 : dir === "up" ? -90 : 0;
  return (
    <svg viewBox="0 0 12 12" className="arrow" style={{ transform: `rotate(${r}deg)` }} aria-hidden>
      <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
