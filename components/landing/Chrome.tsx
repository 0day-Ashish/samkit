"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { contact, footer, LEGAL_NAME, location, menu, nav, productPage } from "./content";
import { getLenis, goTo, gsap, u } from "./scroll";
import { Dot } from "./ui";

/* =========================================================================
   Brand mark: one fixed element, the logo's lettering (with the petal mark
   above it, shown only in the preloader), moved and scaled with transforms.
   The preloader brings it to the top left of the page; scrolling then takes
   it up and off the page (it does not stay in the header).
   ========================================================================= */

export const LOGO = "/brand/logo.png";
// the logo split at the gap between the petal mark and the lettering (row 308 of 467):
// stacked, the two pieces are the full logo again
const LOGO_MARK = "/brand/logo-mark.png";
const LOGO_WORD = "/brand/logo-word.png";
const LOGO_WORD_ON_DARK = "/brand/logo-word-on-dark.png";
const LOGO_RATIO = 467 / 720; // full logo, height / width
const LOGO_SPLIT = 308 / 467; // where the lettering starts, as a share of the full height

/** the lettering, fixed in the header next to the menu icon on every page */
export function Brand() {
  return (
    <Link prefetch={false} href="/" className="brand" aria-label={LEGAL_NAME} onClick={(e) => { e.preventDefault(); goTo("/"); }}>
      {/* the petal mark sits above the lettering; only the preloader shows it */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="brand__mark" src={LOGO_MARK} alt="" width={720} height={308} />
      {/* white lettering underneath; the dark-lettering version fades in over it on light backgrounds */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="brand__img" src={LOGO_WORD_ON_DARK} alt="" width={720} height={159} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="brand__img brand__img--light" src={LOGO_WORD} alt="" width={720} height={159} />
    </Link>
  );
}

/** the lettering's resting box in px; computed style keeps the fractions offset* would round away */
function brandRest() {
  const el = document.querySelector<HTMLElement>(".brand");
  if (!el) return null;
  const cs = getComputedStyle(el);
  const r = { left: parseFloat(cs.left), top: parseFloat(cs.top), width: parseFloat(cs.width), height: parseFloat(cs.height) };
  return r.width > 0 && r.height > 0 ? r : null;
}

/** transform that places the lettering at a box (x, y, width) in px */
export function brandBox(x: number, y: number, width: number) {
  const r = brandRest();
  if (!r) return { x: 0, y: 0, scale: 1 };
  return { x: x - r.left, y: y - r.top, scale: width / r.width };
}

/** height of the hero's white masthead band, in px */
export const heroBand = () => (window.innerWidth < 768 ? 190 : 150) * u();

/**
 * the full logo (mark over lettering) at the top left of the hero's white band, at the lettering's own
 * size: how far below its place in the header the lettering sits there. Scrolling takes it back up.
 */
export function heroLogoY() {
  const r = brandRest();
  if (!r) return 0;
  const full = r.width * LOGO_RATIO;
  return (heroBand() - full) / 2 + full * LOGO_SPLIT - r.top;
}

/* =========================================================================
   Preloader: coloured grains scattered over a white screen gather into the
   logo and give way to the sharp logo; then the white screen rolls up into
   the hero's masthead band while the lettering shrinks into the header.
   ========================================================================= */

type Box = { x: number; y: number; w: number; h: number };

/** grains sampled from the logo artwork, sorted by colour so fillStyle changes rarely */
type Swarm = {
  n: number;
  sx: Float32Array; // scattered start
  sy: Float32Array;
  tx: Float32Array; // place in the logo
  ty: Float32Array;
  ox: Float32Array; // detour that bunches the grains into a cloud on the way in
  oy: Float32Array;
  d: Float32Array; // start delay, 0..DELAY
  ph: Float32Array; // drift phase
  s0: Float32Array; // grain size while scattered
  s1: number; // grain size once in place
  col: Uint16Array;
  palette: string[];
};

const DELAY = 0.36; // the latest a grain sets off, as a share of the whole gathering
const SPAN = 1 - DELAY; // how long each grain travels, same unit

function buildSwarm(img: HTMLImageElement, box: Box, vw: number, vh: number, target: number): Swarm {
  const cw = Math.max(1, Math.round(box.w));
  const ch = Math.max(1, Math.round(box.h));
  const cv = document.createElement("canvas");
  cv.width = cw;
  cv.height = ch;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, cw, ch);
  const px = g.getImageData(0, 0, cw, ch).data;
  // opaque and not near-white: the white keylines between the petals would vanish on the white screen anyway
  const solid = (i: number) => px[i + 3] > 150 && px[i] + px[i + 1] + px[i + 2] < 690;
  let area = 0;
  for (let i = 0; i < px.length; i += 4) if (solid(i)) area++;
  const step = Math.max(1, Math.sqrt(area / target));

  const xs: number[] = [];
  const ys: number[] = [];
  const cs: number[] = [];
  const keys = new Map<number, number>();
  const palette: string[] = [];
  for (let y = step / 2; y < ch; y += step) {
    for (let x = step / 2; x < cw; x += step) {
      const jx = Math.min(cw - 1, Math.max(0, Math.round(x + (Math.random() - 0.5) * step)));
      const jy = Math.min(ch - 1, Math.max(0, Math.round(y + (Math.random() - 0.5) * step)));
      const i = (jy * cw + jx) * 4;
      if (!solid(i)) continue;
      const r = px[i] >> 4;
      const gr = px[i + 1] >> 4;
      const b = px[i + 2] >> 4;
      const key = (r << 8) | (gr << 4) | b;
      let c = keys.get(key);
      if (c === undefined) {
        c = palette.length;
        keys.set(key, c);
        palette.push(`rgb(${r * 17},${gr * 17},${b * 17})`);
      }
      xs.push(box.x + ((jx + 0.5) * box.w) / cw);
      ys.push(box.y + ((jy + 0.5) * box.h) / ch);
      cs.push(c);
    }
  }

  const n = xs.length;
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => cs[a] - cs[b]);
  const f = () => new Float32Array(n);
  const sw: Swarm = { n, sx: f(), sy: f(), tx: f(), ty: f(), ox: f(), oy: f(), d: f(), ph: f(), s0: f(), s1: step * 1.1, col: new Uint16Array(n), palette };
  const spread = box.w * 0.2;
  const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; // -1..1, mostly near 0
  order.forEach((k, i) => {
    sw.tx[i] = xs[k];
    sw.ty[i] = ys[k];
    sw.col[i] = cs[k];
    sw.sx[i] = (Math.random() * 1.1 - 0.05) * vw;
    sw.sy[i] = (Math.random() * 1.1 - 0.05) * vh;
    sw.ox[i] = bell() * spread;
    sw.oy[i] = bell() * spread * 0.7;
    // the mark settles a little before the lettering under it
    sw.d[i] = DELAY * (0.6 * ((ys[k] - box.y) / box.h) + 0.4 * Math.random());
    sw.ph[i] = Math.random() * Math.PI * 2;
    sw.s0[i] = 1.4 + Math.random() * 1.6;
  });
  return sw;
}

const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** p: gathering progress 0..1; time: seconds, for the drift; wobble: drift radius in px */
function drawSwarm(ctx: CanvasRenderingContext2D, sw: Swarm, p: number, time: number, wobble: number) {
  let cur = -1;
  for (let i = 0; i < sw.n; i++) {
    let t = (p - sw.d[i]) / SPAN;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const e = inOut(t);
    const bulge = Math.sin(Math.PI * e);
    const free = (1 - e) * wobble;
    const a = sw.ph[i] + time;
    const x = sw.sx[i] + (sw.tx[i] - sw.sx[i]) * e + sw.ox[i] * bulge + Math.cos(a) * free;
    const y = sw.sy[i] + (sw.ty[i] - sw.sy[i]) * e + sw.oy[i] * bulge + Math.sin(a * 1.3) * free;
    const s = sw.s0[i] + (sw.s1 - sw.s0[i]) * e;
    if (sw.col[i] !== cur) {
      cur = sw.col[i];
      ctx.fillStyle = sw.palette[cur];
    }
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
}

export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const sheet = el.querySelector<HTMLElement>(".pre__sheet")!;
    const canvas = el.querySelector<HTMLCanvasElement>(".pre__canvas")!;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const k = u();
    const phone = vw < 768;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const html = document.documentElement;
    html.dataset.header = "light";
    html.dataset.logo = "light";
    gsap.set(".header__item", { opacity: 0 });

    // the full logo's box, centred on the screen; the brand element is its lettering, the mark sits above it
    const w = Math.min((phone ? 560 : 480) * k, vw * 0.86, (vh * 0.56) / LOGO_RATIO);
    const box: Box = { x: (vw - w) / 2, y: (vh - w * LOGO_RATIO) / 2, w, h: w * LOGO_RATIO };
    gsap.set(".brand", { ...brandBox(box.x, box.y + box.h * LOGO_SPLIT, box.w), opacity: 0 });
    gsap.set(".brand__mark", { opacity: 1 });

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // the page is ready once it has loaded and its fonts are in; never hold the visitor longer than a few seconds
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts?.ready ?? Promise.resolve();
    const loaded = new Promise((r) => (document.readyState === "complete" ? r(0) : window.addEventListener("load", () => r(0), { once: true })));
    const pageReady = Promise.race([Promise.all([fonts, loaded]), new Promise((r) => setTimeout(r, 6000))]);

    let killed = false;
    let draw: (() => void) | null = null;
    const anims: gsap.core.Animation[] = [];
    const stopDrawing = () => {
      if (draw) gsap.ticker.remove(draw);
      draw = null;
    };

    const exit = () => {
      if (killed) return;
      const band = heroBand();
      const tl = gsap.timeline({ delay: 0.15 });
      // the whole logo shrinks into the top left of the masthead band; the hero's scroll then
      // pushes the mark up and away and lifts the lettering into the header
      tl.to(".brand", { x: 0, y: heroLogoY(), scale: 1, duration: 1.25, ease: "site" }, 0)
        .to(sheet, { scaleY: band / vh, duration: 1.25, ease: "site" }, 0)
        .add(() => {
          // the sheet now matches the hero's own white band exactly; hand over
          el.style.display = "none";
          onDone();
        }, 1.3)
        .to(".header__item", { opacity: 1, duration: 0.6, stagger: 0.06 }, 1.3);
      anims.push(tl);
    };

    const gather = (img: HTMLImageElement | null) => {
      if (killed) return;
      const sw = img && !reduce ? buildSwarm(img, box, vw, vh, phone ? 4200 : 9000) : null;
      const tl = gsap.timeline();
      if (sw) {
        const st = { p: 0, a: 0 };
        const t0 = performance.now();
        draw = () => {
          ctx.clearRect(0, 0, vw, vh);
          ctx.globalAlpha = st.a;
          drawSwarm(ctx, sw, st.p, ((performance.now() - t0) / 1000) * 0.8, 14 * k);
        };
        gsap.ticker.add(draw);
        tl.to(st, { a: 1, duration: 0.35, ease: "power1.out" }, 0)
          .to(st, { p: 1, duration: 2.4, ease: "none" }, 0.05)
          // the grains give way to the sharp logo
          .to(canvas, { opacity: 0, duration: 0.6, ease: "power1.inOut" }, 2.3)
          .to(".brand", { opacity: 1, duration: 0.6, ease: "power1.inOut" }, 2.3)
          .add(stopDrawing);
      } else {
        tl.to(".brand", { opacity: 1, duration: 0.6 }, 0.1);
      }
      anims.push(tl);
      Promise.all([pageReady, tl.then()]).then(exit);
    };

    const img = new Image();
    img.onload = () => gather(img);
    img.onerror = () => gather(null);
    img.src = LOGO;

    return () => {
      killed = true;
      img.onload = img.onerror = null;
      stopDrawing();
      anims.forEach((a) => a.kill());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="pre" ref={root} aria-hidden>
      <div className="pre__sheet" />
      <canvas className="pre__canvas" />
    </div>
  );
}

/* =========================================================================
   Header (no favourites button)
   ========================================================================= */

export function Header({ onMenu, onContact }: { onMenu: () => void; onContact: () => void }) {
  const path = usePathname();
  // scrolling down slides the header (and the lettering) up out of sight, scrolling up brings it back;
  // not over the first screen, where the hero lifts the logo into the header
  useEffect(() => {
    const html = document.documentElement;
    let last = window.scrollY;
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      const d = y - last;
      if (Math.abs(d) < 8) return; // let small steps add up, so slow scrolling still counts
      last = y;
      if (d > 0 && y > window.innerHeight) html.dataset.navHidden = "";
      else delete html.dataset.navHidden;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      delete html.dataset.navHidden;
    };
  }, []);
  return (
    <header className="header">
      <button className="header__burger header__item" onClick={onMenu} aria-label="Open menu">
        <i />
        <i />
      </button>
      <nav className="header__nav" aria-label="Main">
        {nav.tabs.map((t) => (
          <Link
            key={t.target}
            prefetch={false}
            href={t.target}
            className="header__link header__item header__tab"
            aria-current={t.target === path ? "page" : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return; // new tab / window
              e.preventDefault();
              goTo(t.target);
            }}
          >
            {t.label}
          </Link>
        ))}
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
                  setTimeout(() => goTo(m.target), 500);
                }}
              >
                <span>{m.label}</span>
                <Dot n={m.num} className="dot--dark" />
              </a>
            </li>
          ))}
          {/* the homepage sections, where the screen is too narrow for the header's tabs */}
          <li className="cp__in mn__subrow mn__sections" style={stagger(menu.length)}>
            <span className="t-small t-grey">{nav.sections}</span>
            <span className="mn__sub">
              {nav.tabs
                .filter((t) => t.target.startsWith("/#"))
                .map((t) => (
                  <a
                    key={t.target}
                    href={t.target}
                    className="mn__sublink"
                    onClick={(e) => {
                      e.preventDefault();
                      onClose();
                      setTimeout(() => goTo(t.target), 500);
                    }}
                  >
                    {t.label}
                  </a>
                ))}
            </span>
          </li>
          {/* the products' own pages, smaller, under the main links */}
          <li className="cp__in mn__subrow" style={stagger(menu.length + 1)}>
            <span className="t-small t-grey">{productPage.kicker}</span>
            <span className="mn__sub">
              {location.cards.map((c) => (
                <a
                  key={c.slug}
                  href={`/products/${c.slug}`}
                  className="mn__sublink"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    setTimeout(() => goTo(`/products/${c.slug}`), 500);
                  }}
                >
                  {c.title.join(" ")}
                </a>
              ))}
            </span>
          </li>
        </ul>
        <div className="mn__foot cp__in" style={stagger(menu.length + 2)}>
          <p className="t-small t-grey mn__contact">
            {contact.people.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`}>
                {p.name}: {p.phone}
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
   Call button: fixed in the bottom-right corner of every page, a green round
   phone button with its label beside it; hovering the label shows the number
   ========================================================================= */

export function CallUs({ show }: { show: boolean }) {
  const { label, phone, tel } = contact.call;
  return (
    <a href={`tel:${tel}`} className={`call ${show ? "" : "is-hidden"}`} aria-label={`${label} ${phone}`}>
      <span className="call__label" aria-hidden="true">
        <span className="call__in">
          <span className="call__txt">{label}</span>
          <span className="call__txt call__txt--num">{phone}</span>
        </span>
      </span>
      <span className="call__btn" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="call__icon">
          <path
            fill="currentColor"
            d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.98.98 0 0 0-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"
          />
        </svg>
      </span>
    </a>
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
