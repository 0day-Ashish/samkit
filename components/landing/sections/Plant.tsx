"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { closer, location, plan, productPage, products } from "../content";
import { goTo, gsap, u } from "../scroll";
import { Arrow, Counter, Dot, Icon, Lines, Panel, Ph, Plus, Segments, useAutoHeader, useHeaderTheme, useScene } from "../ui";

const vh = () => window.innerHeight;
/** a point in the closer's 460vh of scroll, as a fraction of it */
const v460 = (n: number) => n / 460;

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
  // white stage behind the navy product card
  useAutoHeader(ref, [".loc__panel"]);
  const n = location.cards.length;

  useScene(
    ref,
    (tl, q) => {
      tl.fromTo(q(".loc__bg0"), { scale: 1.2 }, { scale: 1, duration: 0.14 }, 0)
        .fromTo(q(".loc__panel"), { y: () => vh() }, { y: 0, duration: 0.11, ease: "power2.out" }, 0.02)
        .fromTo(q(".loc__intro > *"), { autoAlpha: 0, y: () => 30 * u() }, { autoAlpha: 1, y: 0, duration: 0.06, stagger: 0.01 }, 0.08)
        // morph into card
        .to(q(".loc__intro > *"), { autoAlpha: 0, duration: 0.04 }, 0.21)
        // the intro panel rises to just under the header and becomes the full-width product card
        .fromTo(
          q(".loc__panel"),
          { top: () => 0.4 * vh() },
          { top: () => (window.innerWidth < 768 ? 0.3 * vh() : Math.max(0.12 * vh(), 76 * u())), duration: 0.1, ease: "power2.inOut" },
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
        <Panel side="right" tab="0px" step="calc(var(--u) * 80)" className="loc__panel" fit=".loc__title">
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
                {/* the product on its own lit stage, with the card's number large and faint behind it */}
                <div className="loc__stage">
                  <span className="loc__num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.product} alt={c.title.join(" ")} className="loc__product" draggable={false} decoding="async" />
                </div>
                <div className="loc__cinfo">
                  <p className="t-small t-grey loc__ctext">{c.text}</p>
                  <dl className="loc__specs">
                    {c.specs.map((sp) => (
                      <div className="loc__spec" key={sp.label}>
                        <dt className="t-small t-grey">{sp.label}</dt>
                        <dd className="t-small">{sp.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link
                    prefetch={false}
                    href={`/products/${c.slug}`}
                    className="pd-link t-small loc__more"
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(`/products/${c.slug}`);
                    }}
                  >
                    {productPage.view} <Arrow />
                  </Link>
                </div>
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
   CLOSER, then VISION: one white panel over a motion image; its text
   changes from the closer to the vision (with the founders' message)
   ========================================================================= */

export function Closer() {
  const ref = useRef<HTMLElement>(null);
  // the founders' message opens in the box, in place of the vision text
  const [open, setOpen] = useState(false);
  const msgId = useId();
  useHeaderTheme(ref, "dark");
  useScene(
    ref,
    (tl, q) => {
      // timed in vh of scroll: the scene is 560vh, so it scrolls 460vh, and the closing banner
      // (.tm) starts sliding over the box for the last 100vh; the vision text has settled before that
      const v = v460;
      // both texts start hidden: a staggered fromTo only puts its first word in the "from" state up
      // front, so without this the vision text would show through the closer text before its turn
      gsap.set(q(".closer__line"), { yPercent: 100, autoAlpha: 0 });
      tl.fromTo(q(".closer__bg"), { scale: 1.25 }, { scale: 1, duration: 1 }, 0)
        .fromTo(q(".closer__panel"), { y: () => vh() * 0.75 }, { y: 0, duration: v(80), ease: "power2.out" }, 0)
        .fromTo(q(".closer__set--a .closer__line"), { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: v(28), stagger: { amount: v(40) }, ease: "power2.out" }, v(44))
        .fromTo(q(".closer__set--a .closer__label"), { autoAlpha: 0 }, { autoAlpha: 1, duration: v(20) }, v(50))
        // the same box changes its text to the vision: the closer text lifts away, the vision text rises in
        .call(() => setOpen(false), undefined, v(190))
        .to(q(".closer__set--a .closer__line"), { yPercent: -100, autoAlpha: 0, duration: v(16), stagger: { amount: v(12) }, ease: "power2.in" }, v(190))
        .to(q(".closer__set--a .closer__label"), { autoAlpha: 0, duration: v(14) }, v(190))
        .fromTo(q(".closer__set--b .closer__line"), { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: v(26), stagger: { amount: v(36) }, ease: "power2.out" }, v(220))
        .fromTo(q(".closer__set--b .closer__label"), { autoAlpha: 0 }, { autoAlpha: 1, duration: v(18) }, v(224))
        .fromTo(q(".closer__cta"), { autoAlpha: 0 }, { autoAlpha: 1, duration: v(16) }, v(270));
    },
    // the scroll slows where each text has fully come in
    [v460(150), v460(325)],
  );
  return (
    <section className={`closer scene under${open ? " closer--open" : ""}`} ref={ref} data-theme="dark">
      <div className="scene__sticky">
        <Ph pic={closer.image} className="closer__bg fill" />
        <Panel side="left" tab="calc(var(--u) * 710)" step="calc(var(--u) * 56)" theme="light" className="closer__panel">
          <div className="closer__set closer__set--a">
            <p className="t-small t-grey closer__label">
              <Lines lines={closer.label} />
            </p>
            <BoxText lead={closer.lead} text={closer.text} />
          </div>
          <div className="closer__set closer__set--b">
            <p className="t-small t-grey closer__label">
              <Lines lines={products.kicker} />
            </p>
            <BoxText lead={`${products.title}.`} text={products.body} />
            <div className="closer__msg" id={msgId} aria-hidden={!open} data-lenis-prevent>
              <p className="t-small t-grey closer__msgname">
                <Lines lines={products.quote.name} />
              </p>
              <p className="closer__msgtext">{products.quote.text}</p>
            </div>
            <button className="closer__cta" aria-expanded={open} aria-controls={msgId} onClick={() => setOpen((o) => !o)}>
              <span className="t-small">{open ? products.quote.close : <Lines lines={products.quote.cta} />}</span>
              <i className="roundbtn">
                <Plus />
              </i>
            </button>
          </div>
        </Panel>
      </div>
    </section>
  );
}

/** the box's big text: a grey lead set to the right, then the text, one mask per word so it wraps like a paragraph */
function BoxText({ lead, text }: { lead: string; text: string }) {
  return (
    <p className="t-h3 closer__text">
      <span className="closer__mask closer__mask--lead">
        <span className="closer__line t-grey closer__lead">{lead}</span>
      </span>
      {text.split(" ").map((w, i) => (
        <span className="closer__mask closer__mask--word" key={i}>
          <span className="closer__line">{w}&nbsp;</span>
        </span>
      ))}
    </p>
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
