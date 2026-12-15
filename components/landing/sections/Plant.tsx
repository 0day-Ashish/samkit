"use client";

import { useRef } from "react";
import { applications, closer, location, plan } from "../content";
import { u } from "../scroll";
import { Counter, Dot, Icon, Lines, Panel, Ph, Segments, useAutoHeader, useHeaderTheme, useScene } from "../ui";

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
        // the intro panel rises a little and becomes the full-width product card
        .fromTo(
          q(".loc__panel"),
          { top: () => 0.4 * vh() },
          { top: () => (window.innerWidth < 768 ? 0.3 : 0.2) * vh(), duration: 0.1, ease: "power2.inOut" },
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.product} alt={c.title.join(" ")} className="loc__product" draggable={false} decoding="async" />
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
        .fromTo(q(".closer__line"), { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.14, stagger: { amount: 0.2 }, ease: "power2.out" }, 0.22)
        .fromTo(q(".closer__label"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.25);
    },
    [0.6],
  );
  const words = closer.text.split(" ");
  const lines: string[] = [];
  // one mask per word so the text wraps like a normal paragraph at any width
  for (const w of words) lines.push(w);
  return (
    <section className="closer scene under" ref={ref} data-theme="dark">
      <div className="scene__sticky">
        <Ph pic={closer.image} className="closer__bg fill" />
        <Panel side="left" tab="calc(var(--u) * 710)" step="calc(var(--u) * 56)" theme="light" className="closer__panel">
          <p className="t-small t-grey closer__label">
            <Lines lines={closer.label} />
          </p>
          <p className="t-h3 closer__text">
            <span className="closer__mask closer__mask--lead">
              <span className="closer__line t-grey closer__lead">{closer.lead}</span>
            </span>
            {lines.map((l, i) => (
              <span className="closer__mask closer__mask--word" key={i}>
                <span className="closer__line">{l}&nbsp;</span>
              </span>
            ))}
          </p>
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
  // white stage behind the navy card
  useAutoHeader(ref, [".app__card"]);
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
              <span className="t-text app__ttitle">{s.title}</span>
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
