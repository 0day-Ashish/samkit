"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { BRAND, contact, footer, LEGAL_NAME, network, partners, technology } from "../content";
import { gsap, scrollToTarget, u } from "../scroll";
import { Arrow, Dot, Icon, Lines, Panel, Ph, Plus, useHeaderTheme, useScene } from "../ui";

const vh = () => window.innerHeight;

function ChapterScene({
  id,
  cls,
  data,
  theme,
  tab,
}: {
  id: string;
  cls: string;
  data: { title: string; num: number; kicker: string[]; body: string; image: Parameters<typeof Ph>[0]["pic"] };
  theme: "dark" | "light";
  tab: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useScene(
    ref,
    (tl, q) => {
      tl.fromTo(q(".chs__bg"), { scale: 1.22 }, { scale: 1, duration: 0.5 }, 0)
        .fromTo(q(".chap"), { y: () => vh() * 0.62 }, { y: 0, duration: 0.3, ease: "power2.out" }, 0.04)
        .fromTo(q(".chap__in"), { autoAlpha: 0, y: () => 30 * u() }, { autoAlpha: 1, y: 0, duration: 0.15, stagger: 0.03 }, 0.2);
    },
    [0.5],
  );
  return (
    <section className={`chs scene under ${cls}`} ref={ref} id={id} data-theme="dark">
      <div className="scene__sticky">
        <Ph pic={data.image} className="chs__bg fill" />
        <Panel side="left" theme={theme} tab={`calc(var(--u) * ${tab})`} step="calc(var(--u) * 60)" className="chap" fit=".chap__title">
          <h2 className="t-h1 chap__title chap__in">{data.title}</h2>
          <Dot n={data.num} className={`chap__dot chap__in ${theme === "light" ? "dot--dark" : ""}`} />
          <p className="t-small t-grey chap__kicker chap__in">
            <Lines lines={data.kicker} />
          </p>
          <p className="t-text chap__body chap__in">{data.body}</p>
        </Panel>
      </div>
    </section>
  );
}

/* =========================================================================
   TECHNOLOGY
   ========================================================================= */

export function Technology() {
  return <ChapterScene id="technology" cls="tech" data={technology} theme="dark" tab={540} />;
}

// line-art machinery, drawn on scroll
const PIPES = [
  "M150 0 V170 a40 40 0 0 0 40 40 H330",
  "M190 0 V150 a20 20 0 0 0 20 20 H330",
  "M330 150 H420 V240 H330 Z",
  "M420 180 H470 a30 30 0 0 1 30 30 V420",
  "M440 200 H462 a14 14 0 0 1 14 14 V420",
  "M150 160 a30 18 0 0 0 60 0",
  "M330 240 L 250 300 a50 50 0 0 1 -60 0 L 120 250",
  "M300 260 L 240 320 a70 70 0 0 1 -90 0 L 90 280",
  "M120 0 V100",
  "M220 0 V80",
];

export function TechMore() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useLayoutEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      gsap.fromTo(q(".tm__svg path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.04, ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "top -20%", scrub: true } });
      gsap.fromTo(q(".tm__text"), { autoAlpha: 0, y: () => 60 * u() }, { autoAlpha: 1, y: 0, ease: "none", scrollTrigger: { trigger: q(".tm__text")[0], start: "top 95%", end: "top 65%", scrub: true } });
      gsap.fromTo(q(".tm__card"), { y: () => 180 * u() }, { y: 0, ease: "none", scrollTrigger: { trigger: q(".tm__row")[0], start: "top bottom", end: "top 40%", scrub: true } });
      gsap.fromTo(q(".tm__li"), { autoAlpha: 0, y: () => 30 * u() }, { autoAlpha: 1, y: 0, stagger: 0.12, ease: "none", scrollTrigger: { trigger: q(".tm__row")[0], start: "top 90%", end: "top 35%", scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section className="tm" ref={ref} data-theme="dark">
      <svg className="tm__svg" viewBox="0 0 520 440" aria-hidden>
        {PIPES.map((d, i) => (
          <path key={i} d={d} pathLength={1} />
        ))}
      </svg>
      <p className="t-small t-grey tm__text">{technology.text}</p>
      <div className="tm__row">
        <div className="tm__card">
          <p className="t-text">{technology.feature}</p>
          <Icon name="leaf" className="tm__icon" />
        </div>
        <ul className="tm__list">
          {technology.list.map((l, i) => (
            <li className="tm__li t-small" key={i}>
              <i className="roundbtn roundbtn--ghost">
                <Plus />
              </i>
              {l}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* =========================================================================
   NETWORK (infrastructure)
   ========================================================================= */

export function Network() {
  return <ChapterScene id="network" cls="net" data={network} theme="light" tab={926} />;
}

export function NetworkMore() {
  const ref = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);
  const n = network.slides.length;
  useHeaderTheme(ref, "dark");
  useLayoutEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      gsap.fromTo(q(".nm__closing, .nm__text"), { autoAlpha: 0, y: () => 60 * u() }, { autoAlpha: 1, y: 0, stagger: 0.2, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "top 20%", scrub: true } });
      gsap.fromTo(q(".nm__slider"), { y: () => 160 * u() }, { y: 0, ease: "none", scrollTrigger: { trigger: q(".nm__slider")[0], start: "top bottom", end: "top 40%", scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section className="nm" ref={ref} data-theme="dark">
      <p className="t-text nm__closing">{network.closing}</p>
      <p className="t-small t-grey nm__text">{network.text}</p>
      <div className="nm__slider">
        <div className="nm__frame">
          <div className="nm__track" style={{ transform: `translateX(${-idx * 100}%)` }}>
            {network.slides.map((s, i) => (
              <div className="nm__slide" key={i}>
                <Ph pic={s} className="fill" />
              </div>
            ))}
          </div>
        </div>
        <div className="nm__ctrl">
          <span className="t-small nm__count">
            {idx + 1} <i>/</i> {n}
          </span>
          <button className="roundbtn roundbtn--white" aria-label="Previous slide" onClick={() => setIdx((idx - 1 + n) % n)}>
            <Arrow dir="left" />
          </button>
          <button className="roundbtn roundbtn--white" aria-label="Next slide" onClick={() => setIdx((idx + 1) % n)}>
            <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   PARTNERS (team)
   ========================================================================= */

export function Partners() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "light");
  useLayoutEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      gsap.fromTo(q(".pt__card"), { y: (i) => (140 + i * 90) * u() }, { y: 0, ease: "none", scrollTrigger: { trigger: q(".pt__cards")[0], start: "top bottom", end: "top 35%", scrub: true } });
      gsap.fromTo(q(".pt__head > *"), { autoAlpha: 0, y: () => 40 * u() }, { autoAlpha: 1, y: 0, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top 40%", scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section className="pt" ref={ref} id="partners" data-theme="light">
      <div className="pt__head">
        <h2 className="t-h1 pt__title">{partners.title}</h2>
        <Dot n={partners.num} className="dot--dark pt__dot" />
      </div>
      <p className="t-small pt__kicker">{partners.kicker}</p>
      <div className="pt__cards">
        {partners.cards.map((c, i) => (
          <div className="pt__card" key={i}>
            <p className="t-small">{c.label}</p>
            <span className="pt__name">{c.name}</span>
            <i className="roundbtn roundbtn--ghost pt__plus">
              <Plus />
            </i>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================================
   FOOTER
   ========================================================================= */

export function Footer({ onContact }: { onContact: () => void }) {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  return (
    <footer className="ft" ref={ref} data-theme="dark">
      <button className="btn-white ft__contact" onClick={onContact}>
        {footer.contact}
      </button>
      <a
        href="#top"
        className="t-h1 ft__brand"
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(0);
        }}
      >
        {BRAND}
      </a>
      <div className="ft__info t-small">
        <address className="ft__address">
          <Lines lines={contact.address} />
          <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer" className="ft__link">
            {contact.directions} <Arrow />
          </a>
        </address>
        <ul className="ft__people">
          {contact.people.map((p) => (
            <li key={p.tel}>
              <span className="t-grey">{p.name}</span>
              <a href={`tel:${p.tel}`} className="ft__link">
                {p.phone}
              </a>
            </li>
          ))}
          <li>
            <span className="t-grey">Email</span>
            <a href={`mailto:${contact.email}`} className="ft__link">
              {contact.email}
            </a>
          </li>
        </ul>
      </div>
      <div className="ft__row t-small">
        <span>
          © {footer.year}. {LEGAL_NAME}
        </span>
        <a href="/privacy" className="ft__privacy">
          {footer.privacy}
        </a>
        <span className="ft__credit">{footer.credit}</span>
      </div>
      <hr className="ft__hr" />
      <p className="ft__note">{footer.note}</p>
    </footer>
  );
}
