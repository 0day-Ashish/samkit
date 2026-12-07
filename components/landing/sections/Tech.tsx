"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { contact, footer, LEGAL_NAME, technology } from "../content";
import { gsap, scrollToTarget, u } from "../scroll";
import { Arrow, Dot, Lines, Panel, Ph, useHeaderTheme, useScene } from "../ui";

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

/** Notched image card: arrows, 1 / n counter, swipe or drag to change slide. */
function CardSwipe() {
  const slides = technology.slides;
  const n = slides.length;
  const [idx, setIdx] = useState(0);
  const go = (d: number) => setIdx((i) => (i + d + n) % n);
  const start = useRef<number | null>(null);
  return (
    <div className="tm__card cs">
      <div
        className="cs__frame"
        onPointerDown={(e) => {
          start.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (start.current === null) return;
          const dx = e.clientX - start.current;
          start.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <div className="cs__track" style={{ transform: `translateX(${-idx * 100}%)` }}>
          {slides.map((s, i) => (
            <div className="cs__slide" key={i} aria-hidden={i !== idx}>
              <Ph pic={s.image} className="fill" />
              <p className="t-text cs__caption">{s.caption}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="cs__ctrl">
        <span className="t-small cs__count">
          {idx + 1} <i>/</i> {n}
        </span>
        <button className="roundbtn roundbtn--white" aria-label="Previous slide" onClick={() => go(-1)}>
          <Arrow dir="left" />
        </button>
        <button className="roundbtn roundbtn--white" aria-label="Next slide" onClick={() => go(1)}>
          <Arrow />
        </button>
      </div>
    </div>
  );
}

/** `flow`: placed after a normal (non-pinned) section, so it must not slide up over it */
export function TechMore({ flow = false }: { flow?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useLayoutEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      gsap.fromTo(q(".tm__text"), { autoAlpha: 0, y: () => 60 * u() }, { autoAlpha: 1, y: 0, ease: "none", scrollTrigger: { trigger: q(".tm__text")[0], start: "top 95%", end: "top 65%", scrub: true } });
      gsap.fromTo(q(".tm__card"), { y: () => 180 * u() }, { y: 0, ease: "none", scrollTrigger: { trigger: q(".tm__row")[0], start: "top bottom", end: "top 40%", scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section className={`tm${flow ? " tm--flow" : ""}`} ref={ref} data-theme="dark">
      <p className="t-small t-grey tm__text">{technology.text}</p>
      <div className="tm__row">
        <CardSwipe />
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
        className="ft__brand"
        aria-label={LEGAL_NAME}
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(0);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-on-dark.png" alt={LEGAL_NAME} className="ft__logo" />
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
