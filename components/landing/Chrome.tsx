"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BRAND, contact, footer, menu, nav, preloader } from "./content";
import { getLenis, gsap, scrollToTarget, u } from "./scroll";
import { Dot, Ph } from "./ui";

/* =========================================================================
   Brand mark — one fixed element. The preloader and the hero move it around;
   at rest it is the small header logo.
   ========================================================================= */

export function Brand() {
  return (
    <a href="#top" className="brand" aria-label={BRAND} onClick={(e) => { e.preventDefault(); scrollToTarget(0); }}>
      {BRAND}
    </a>
  );
}

/** transform that places the header logo at a box (x, y, width) in px */
export function brandBox(x: number, y: number, width: number) {
  const el = document.querySelector<HTMLElement>(".brand");
  if (!el) return { x: 0, y: 0, scale: 1 };
  const r = el.offsetWidth;
  const left = el.offsetLeft;
  const top = el.offsetTop;
  return { x: x - left, y: y - top, scale: width / r };
}

export const heroBrand = () => brandBox(45 * u(), 222 * u(), 455 * u());

/* =========================================================================
   Preloader
   ========================================================================= */

// panel silhouettes: [t0, xa, t1, W1, ya, W2, yb, W3, H] in design px, relative to the panel origin
const STATES = [
  [40, 177, 0, 330, 30, 453, 270, 420, 360],
  [0, 205, 22, 453, 196, 430, 292, 453, 360],
  [50, 150, 0, 440, 232, 453, 300, 440, 360],
  [12, 145, 0, 453, 196, 440, 282, 420, 360],
];

type Pts = number[][];

function polyPts(ox: number, oy: number, s: number[], k: number): Pts {
  const [t0, xa, t1, W1, ya, W2, yb, W3, H] = s.map((v) => v * k);
  return [
    [ox, oy + t0],
    [ox + xa, oy + t0],
    [ox + xa, oy + t1],
    [ox + W1, oy + t1],
    [ox + W1, oy + ya],
    [ox + W2, oy + ya],
    [ox + W2, oy + yb],
    [ox + W3, oy + yb],
    [ox + W3, oy + H],
    [ox, oy + H],
  ];
}

function heroPts(): Pts {
  const k = u();
  const W = window.innerWidth;
  return [[0, 0], [0, 0], [0, 0], [W, 0], [W, 212 * k], [730 * k, 212 * k], [730 * k, 312 * k], [730 * k, 312 * k], [730 * k, 312 * k], [0, 312 * k]];
}

const css = (pts: Pts) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;

/** morph an element's clip-path polygon between two point lists */
function morph(el: HTMLElement, cur: { pts: Pts }, to: Pts, vars: gsap.TweenVars) {
  // the start shape is read when the tween actually starts, not when it is created:
  // tweens queued in a timeline would otherwise begin from an outdated shape and snap
  let from: Pts | null = null;
  const o = { t: 0 };
  return gsap.to(o, {
    t: 1,
    ...vars,
    onStart: () => {
      from = cur.pts.map((p) => [...p]);
    },
    onUpdate: () => {
      from ??= cur.pts.map((p) => [...p]);
      cur.pts = from.map(([x, y], i) => [x + (to[i][0] - x) * o.t, y + (to[i][1] - y) * o.t]);
      el.style.clipPath = css(cur.pts);
    },
  });
}

export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);

  useLayoutEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const k = u();
    const ox = window.innerWidth / 2 - (453 / 2) * k;
    const oy = window.innerHeight / 2 - 200 * k;
    const shape = q(".pre__shape")[0] as HTMLElement;
    const pctEl = q(".pre__pct")[0] as HTMLElement;
    const placePct = (s: number[]) => ({ left: ox + s[7] * k - 20 * k, top: oy + s[8] * k - 34 * k });

    const cur = { pts: polyPts(ox, oy, STATES[0], k) };
    shape.style.clipPath = css(cur.pts);
    gsap.set(pctEl, placePct(STATES[0]));
    const pre = brandBox(ox + 25 * k, oy + 62 * k, 262 * k);
    document.documentElement.dataset.header = "light";
    document.documentElement.dataset.logo = "light";
    gsap.set(".brand", { ...pre, opacity: 0 });
    gsap.set(".header__item", { opacity: 0 });

    // --- progress: real load + a minimum show time
    const counter = { v: 0 };
    let target = 30;
    const loaded = () => (target = 100);
    const fontsP = (document as Document & { fonts?: FontFaceSet }).fonts?.ready ?? Promise.resolve();
    Promise.all([fontsP, new Promise((r) => (document.readyState === "complete" ? r(0) : window.addEventListener("load", () => r(0), { once: true })))]).then(loaded);
    setTimeout(() => (target = Math.max(target, 70)), 600);

    const intro = gsap.timeline();
    intro
      .fromTo(q(".pre__bg"), { opacity: 0, scale: 1.18, rotate: -6 }, { opacity: 1, scale: 1, rotate: 0, duration: 2.4, ease: "power2.out" }, 0.15)
      .to(".brand", { opacity: 1, duration: 0.5 }, 0.35);

    let state = 0;
    let finished = false;
    const tick = () => {
      const minT = Math.min(1, intro.time() / 2.3);
      const goal = Math.min(target, 100 * minT + (target < 100 ? 0 : 0));
      counter.v += (goal - counter.v) * 0.08;
      if (goal - counter.v < 0.4) counter.v = goal;
      const v = Math.round(counter.v);
      setPct(v);
      const ns = v >= 99 ? 3 : v >= 66 ? 2 : v >= 33 ? 1 : 0;
      if (ns !== state) {
        state = ns;
        morph(shape, cur, polyPts(ox, oy, STATES[ns], k), { duration: 0.7, ease: "site" });
        gsap.to(pctEl, { ...placePct(STATES[ns]), duration: 0.7, ease: "site" });
      }
      if (v >= 100 && !finished) {
        finished = true;
        gsap.ticker.remove(tick);
        exit();
      }
    };
    gsap.ticker.add(tick);

    const exit = () => {
      const tl = gsap.timeline({ delay: 0.35 });
      tl.to(q(".pre__bg"), { opacity: 0, scale: 0.94, duration: 0.7, ease: "power2.in" }, 0)
        .to(pctEl, { opacity: 0, duration: 0.3 }, 0.55)
        .add(morph(shape, cur, heroPts(), { duration: 1.35, ease: "site" }), 0.6)
        .to(".brand", { ...heroBrand(), duration: 1.35, ease: "site" }, 0.6)
        .to(q(".pre__back"), { opacity: 0, duration: 0.9, ease: "power1.inOut" }, 1.85)
        .to(".header__item", { opacity: 1, duration: 0.6, stagger: 0.06 }, 2.1)
        .add(() => {
          el.style.pointerEvents = "none";
          onDone();
        }, 2.2)
        .set(el, { display: "none" }, 2.9);
    };

    return () => {
      gsap.ticker.remove(tick);
      intro.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="pre" ref={root} aria-hidden>
      <div className="pre__back" />
      <div className="pre__bgwrap">
        <Ph pic={preloader} className="pre__bg" />
      </div>
      <div className="pre__shape" />
      <span className="pre__pct t-lead">{pct}%</span>
    </div>
  );
}

/* =========================================================================
   Header (no favourites button)
   ========================================================================= */

export function Header({ onMenu, onContact }: { onMenu: () => void; onContact: () => void }) {
  return (
    <header className="header">
      <button className="header__burger header__item" onClick={onMenu} aria-label="Open menu">
        <i />
        <i />
      </button>
      <nav className="header__nav">
        <a href="#plant" className="header__link header__item" onClick={(e) => { e.preventDefault(); scrollToTarget("#plant"); }}>
          {nav.primary}
        </a>
        <button className="header__link header__item header__contact" onClick={onContact}>
          {nav.contact}
        </button>
      </nav>
    </header>
  );
}

/* =========================================================================
   Side modals: menu + contact form
   ========================================================================= */

/**
 * Left slide-in panel shared by the menu and the contact form:
 * dims the page, slides in from the left, the title rises, content staggers in.
 */
function SlidePanel({
  open,
  onClose,
  label,
  title,
  onOpened,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  title: string;
  onOpened?: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const l = getLenis();
    l?.stop();
    const t = onOpened ? setTimeout(onOpened, 900) : undefined;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", esc);
      l?.start();
    };
  }, [open, onClose, onOpened]);
  return (
    <div className={`cp ${open ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-label={label} aria-hidden={!open} inert={!open}>
      <div className="cp__bg" onClick={onClose} />
      <div className="cp__panel" data-lenis-prevent>
        <h2 className="t-h1 cp__title">
          <span>{title}</span>
        </h2>
        <button className="cp__close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 12 12" aria-hidden>
            <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1" />
          </svg>
        </button>
        {children}
      </div>
    </div>
  );
}

/** stagger index for .cp__in children */
const stagger = (i: number) => ({ ["--i" as string]: i }) as React.CSSProperties;

export function Menu({ open, onClose, onContact }: { open: boolean; onClose: () => void; onContact: () => void }) {
  return (
    <SlidePanel open={open} onClose={onClose} label="Menu" title="Menu">
      <nav className="cp__menu">
        <ul className="mn__list">
          {menu.map((m, i) => (
            <li key={m.num} className="cp__in" style={stagger(i)}>
              <a
                href={m.target}
                className="mn__link"
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                  setTimeout(() => scrollToTarget(m.target), 500);
                }}
              >
                <span>{m.label}</span>
                <Dot n={m.num} className="dot--dark" />
              </a>
            </li>
          ))}
        </ul>
        <div className="mn__foot cp__in" style={stagger(menu.length)}>
          <p className="t-small t-grey mn__contact">
            {contact.people.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`}>
                {p.name} — {p.phone}
              </a>
            ))}
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </p>
          <button
            className="cp__send t-small"
            onClick={() => {
              onClose();
              setTimeout(onContact, 450);
            }}
          >
            {footer.contact}
          </button>
        </div>
      </nav>
    </SlidePanel>
  );
}

/** Contact side panel. */
export function Contact({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const focusName = useCallback(() => nameRef.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (open) return;
    // reset to a fresh form once the panel has slid away
    const t = setTimeout(() => setSent(false), 900);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <SlidePanel open={open} onClose={onClose} label="Contact" title={sent ? "Thank you" : "Contact us"} onOpened={focusName}>
      {sent ? (
        <p className="t-text cp__done cp__in" style={stagger(0)}>
          We have received your request.
          <br />
          Our team will contact you shortly.
        </p>
      ) : (
        <form
          className="cp__form"
          onSubmit={(e) => {
            e.preventDefault();
            // TODO: deliver submissions (email service / API route) before launch
            setSent(true);
          }}
        >
          <div className="cp__fields cp__in" style={stagger(0)}>
            <input ref={nameRef} className="cp__input" name="name" placeholder="Your name" required autoComplete="name" aria-label="Your name" />
            <input className="cp__input" name="phone" type="tel" placeholder="Your phone number" required autoComplete="tel" aria-label="Your phone number" />
          </div>
          <label className="cp__check t-small cp__in" style={stagger(1)}>
            <input type="checkbox" name="consent" required />
            <i aria-hidden />
            <span>
              I <b>consent</b> to the processing of my personal data in accordance with{" "}
              <a href="/privacy" target="_blank" rel="noopener">
                <b>the personal data processing policy</b>
              </a>
            </span>
          </label>
          <label className="cp__check t-small cp__in" style={stagger(2)}>
            <input type="checkbox" name="marketing" />
            <i aria-hidden />
            <span>
              I <b>consent</b> to receiving marketing communications
            </span>
          </label>
          <button className="cp__send t-small cp__in" style={stagger(3)} type="submit">
            Send
          </button>
        </form>
      )}
    </SlidePanel>
  );
}

/* =========================================================================
   Cookie card
   ========================================================================= */

export function Cookie({ show }: { show: boolean }) {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => setHidden(localStorage.getItem("cookie-ok") === "1"), 600);
    return () => clearTimeout(t);
  }, [show]);
  return (
    <div className={`cookie ${hidden ? "is-hidden" : ""}`}>
      <p className="t-small cookie__text">
        <a href="/privacy" className="t-grey">This website uses</a>
        <br />
        cookies
      </p>
      <button
        className="btn-bite cookie__btn"
        onClick={() => {
          localStorage.setItem("cookie-ok", "1");
          setHidden(true);
        }}
      >
        Accept
      </button>
    </div>
  );
}
