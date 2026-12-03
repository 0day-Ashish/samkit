"use client";

import { useLayoutEffect, useRef } from "react";
import { comfort, products, quality, rnd } from "../content";
import { gsap, u } from "../scroll";
import { Arrow, Dot, Icon, Lines, Panel, Ph, Plus, useHeaderTheme, useScene } from "../ui";

const vh = () => window.innerHeight;

/** Title panel used by every chapter: image zooms out, notched panel rises */
function titleIn(tl: gsap.core.Timeline, q: (s: string) => Element[], bg: string, panel: string) {
  tl.fromTo(q(bg), { scale: 1.22 }, { scale: 1, duration: 0.16 }, 0)
    .fromTo(q(panel), { y: () => vh() * 0.62 }, { y: 0, duration: 0.11, ease: "power2.out" }, 0.02)
    .fromTo(q(`${panel} .chap__in`), { autoAlpha: 0, y: () => 30 * u() }, { autoAlpha: 1, y: 0, duration: 0.06, stagger: 0.012 }, 0.08);
}

function reveal(tl: gsap.core.Timeline, q: (s: string) => Element[], layer: string, at: number, d = 0.1) {
  tl.fromTo(q(layer), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: d, ease: "power2.inOut" }, at).fromTo(
    q(`${layer} .ph`),
    { scale: 1.25 },
    { scale: 1, duration: d * 2.2 },
    at,
  );
}

function rise(tl: gsap.core.Timeline, q: (s: string) => Element[], el: string, at: number, d = 0.08) {
  tl.fromTo(q(el), { y: () => vh() * 0.6 }, { y: 0, duration: d, ease: "power2.out" }, at);
}

/** Navy / white chapter panel with big title, number dot, kicker and body */
function Chapter({
  title,
  num,
  kicker,
  body,
  theme,
  side,
  tab,
  className,
}: {
  title: string;
  num: number;
  kicker: string[];
  body: string;
  theme: "dark" | "light";
  side: "left" | "right";
  tab: number;
  className: string;
}) {
  return (
    <Panel side={side} theme={theme} tab={`calc(var(--u) * ${tab})`} step="calc(var(--u) * 60)" className={`chap ${className}`} fit=".chap__title">
      <h2 className="t-h1 chap__title chap__in">{title}</h2>
      <Dot n={num} className={`chap__dot chap__in ${theme === "light" ? "dot--dark" : ""}`} />
      <p className="t-small t-grey chap__kicker chap__in">
        <Lines lines={kicker} />
      </p>
      <p className="t-text chap__body chap__in">{body}</p>
    </Panel>
  );
}

/* =========================================================================
   PRODUCTS (architecture)
   ========================================================================= */

export function Products() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useScene(
    ref,
    (tl, q) => {
      titleIn(tl, q, ".prod__bg", ".prod__chap");
      reveal(tl, q, ".prod__l2", 0.26);
      rise(tl, q, ".prod__card", 0.36);
      reveal(tl, q, ".prod__l3", 0.56);
      rise(tl, q, ".prod__quote", 0.66, 0.1);
      tl.fromTo(q(".prod__quote .quote__in"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06, stagger: 0.015 }, 0.72);
    },
    [0.18, 0.47, 0.86],
  );
  return (
    <section className="prod scene under" ref={ref} id="products" data-theme="dark">
      <div className="scene__sticky">
        <Ph pic={products.image} className="prod__bg fill" />
        <Chapter title={products.title} num={products.num} kicker={products.kicker} body={products.body} theme="dark" side="left" tab={924} className="prod__chap" />
        <div className="prod__l2 fill">
          <Ph pic={products.second.image} className="fill" />
        </div>
        <div className="prod__card smallcard">
          <p className="t-small">{products.second.text}</p>
          <div className="smallcard__arrows">
            <button aria-label="Previous">
              <Arrow dir="left" />
            </button>
            <button aria-label="Next">
              <Arrow />
            </button>
          </div>
        </div>
        <div className="prod__l3 fill">
          <Ph pic={products.quote.image} className="fill" />
        </div>
        <Panel side="left" theme="light" tab="calc(var(--u) * 334)" step="calc(var(--u) * 54)" className="prod__quote quote">
          <p className="t-text quote__name quote__in">
            <Lines lines={products.quote.name} />
          </p>
          <Ph pic={products.quote.thumb} className="quote__thumb quote__in" label={false} />
          <button className="quote__cta quote__in">
            <span className="t-small">
              <Lines lines={products.quote.cta} />
            </span>
            <i className="roundbtn">
              <Plus />
            </i>
          </button>
        </Panel>
      </div>
    </section>
  );
}

/* =========================================================================
   R&D (lobby) — white chapter panel, then floating objects
   ========================================================================= */

export function Rnd() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "light", "top 26px", "top -15%");
  useScene(
    ref,
    (tl, q) => {
      titleIn(tl, q, ".rnd__bg", ".rnd__chap");
      tl.fromTo(q(".rnd__objs"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.12, ease: "power2.inOut" }, 0.3);
      q(".rnd__obj").forEach((o, i) => {
        const sp = [1.4, 0.7, 1.1, 1.8][i] ?? 1;
        tl.fromTo(o, { y: () => vh() * 0.5 * sp, rotate: (i % 2 ? -1 : 1) * 12 }, { y: () => -vh() * 0.2 * sp, rotate: 0, duration: 0.7 }, 0.3);
      });
      tl.fromTo(q(".rnd__otext"), { autoAlpha: 0, y: () => 30 * u() }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.44);
    },
    [0.18, 0.62],
  );
  return (
    <section className="rnd scene under" ref={ref} id="rnd" data-theme="light">
      <div className="scene__sticky">
        <Ph pic={rnd.image} className="rnd__bg fill" />
        <Chapter title={rnd.title} num={rnd.num} kicker={rnd.kicker} body={rnd.body} theme="light" side="right" tab={700} className="rnd__chap" />
        <div className="rnd__objs fill">
          {rnd.objects.map((o, i) => (
            <div className={`rnd__obj rnd__obj--${i}`} key={i}>
              <Ph pic={o} label={false} />
            </div>
          ))}
          <p className="t-small rnd__otext">{rnd.objectsText}</p>
        </div>
      </div>
    </section>
  );
}

export function RndMore() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "light");
  useLayoutEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      gsap.fromTo(q(".more__big > span"), { autoAlpha: 0, y: () => 50 * u() }, { autoAlpha: 1, y: 0, stagger: 0.1, ease: "none", scrollTrigger: { trigger: q(".more__big")[0], start: "top 90%", end: "bottom 60%", scrub: true } });
      gsap.fromTo(q(".more__img .ph"), { scale: 1.25, yPercent: -6 }, { scale: 1, yPercent: 6, ease: "none", scrollTrigger: { trigger: q(".more__img")[0], start: "top bottom", end: "bottom top", scrub: true } });
      q(".more__num").forEach((n) => {
        gsap.fromTo(n.querySelector(".more__value"), { yPercent: 100 }, { yPercent: 0, ease: "power2.out", scrollTrigger: { trigger: n, start: "top 85%", end: "top 55%", scrub: true } });
        gsap.fromTo(n, { "--line": 0 }, { "--line": 1, ease: "none", scrollTrigger: { trigger: n, start: "top 95%", end: "top 45%", scrub: true } });
      });
      q(".more__g").forEach((g, i) => {
        gsap.fromTo(g.querySelector(".ph"), { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: g, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(g, { y: () => (80 + i * 70) * u() }, { y: 0, ease: "none", scrollTrigger: { trigger: g, start: "top bottom", end: "top 25%", scrub: true } });
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section className="more" ref={ref} data-theme="light">
      <p className="t-h3 more__big">
        <span>{rnd.bigTitle}</span>
        <span>{rnd.bigText}</span>
      </p>
      <div className="more__row">
        <div className="more__img">
          <Ph pic={rnd.sideImage} />
        </div>
        <p className="t-small t-grey more__text">{rnd.sideText}</p>
      </div>
      <div className="more__nums">
        {rnd.numbers.map((n, i) => (
          <div className="more__num" key={i}>
            <p className="t-small">
              <Lines lines={n.label} />
            </p>
            <span className="more__mask">
              <span className="more__value">{n.value}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="more__gallery">
        {rnd.gallery.map((g, i) => (
          <div className={`more__g more__g--${i}`} key={i}>
            <Ph pic={g} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================================
   QUALITY (offices)
   ========================================================================= */

export function Quality() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useScene(
    ref,
    (tl, q) => {
      titleIn(tl, q, ".qual__bg", ".qual__chap");
      reveal(tl, q, ".qual__l2", 0.36);
      rise(tl, q, ".qual__card", 0.46);
    },
    [0.18, 0.72],
  );
  return (
    <section className="qual scene under" ref={ref} id="quality" data-theme="dark">
      <div className="scene__sticky">
        <Ph pic={quality.image} className="qual__bg fill" />
        <Chapter title={quality.title} num={quality.num} kicker={quality.kicker} body={quality.body} theme="dark" side="left" tab={690} className="qual__chap" />
        <div className="qual__l2 fill">
          <Ph pic={quality.second} className="fill" />
        </div>
        <div className="qual__card smallcard">
          <p className="t-small">
            <Lines lines={quality.secondLabel} />
          </p>
          <div className="smallcard__arrows">
            <button aria-label="Previous">
              <Arrow dir="left" />
            </button>
            <button aria-label="Next">
              <Arrow />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   COMFORT (quality statement) — words fill in, two cards
   ========================================================================= */

export function Comfort() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "light");
  useLayoutEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      gsap.fromTo(q(".comfort__w"), { color: "#c5c7cf" }, { color: "#070b20", stagger: 0.1, ease: "none", scrollTrigger: { trigger: q(".comfort__text")[0], start: "top 75%", end: "bottom 45%", scrub: true } });
      q(".comfort__card").forEach((c, i) => {
        gsap.fromTo(c, { y: () => (120 + i * 120) * u() }, { y: 0, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top 30%", scrub: true } });
        gsap.fromTo(c.querySelector(".icon"), { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, ease: "none", scrollTrigger: { trigger: c, start: "top 70%", end: "top 35%", scrub: true } });
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section className="comfort" ref={ref} data-theme="light">
      <p className="t-h3 comfort__text">
        <span className="t-grey">{comfort.lead}</span>
        {comfort.text.split(" ").map((w, i) => (
          <span className="comfort__w" key={i}>
            {w}{" "}
          </span>
        ))}
      </p>
      <div className="comfort__cards">
        {comfort.cards.map((c, i) => (
          <Panel key={i} side={i ? "right" : "left"} tab="calc(var(--u) * 474)" step="calc(var(--u) * 50)" className="comfort__card">
            <p className={`t-text comfort__ctitle ${i ? "is-right" : ""}`}>
              <Lines lines={c.title} />
            </p>
            <Icon name={c.icon} className="comfort__icon" />
            <p className="t-small t-grey comfort__ctext">{c.text}</p>
          </Panel>
        ))}
      </div>
    </section>
  );
}
