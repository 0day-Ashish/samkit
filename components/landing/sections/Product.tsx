"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type MouseEvent, type RefObject } from "react";
import { location, productPage } from "../content";
import { goTo } from "../scroll";
import { Arrow, Dot, useHeaderTheme } from "../ui";

/* =========================================================================
   PRODUCT PAGE (/products/<slug>): the product on its lit stage, an
   overview with the full specification, applications, how it is made, and
   the other products. Content: location.cards in content.ts.
   ========================================================================= */

type Card = (typeof location.cards)[number];

const num = (i: number) => String(i + 1).padStart(2, "0");
const go = (target: string) => (e: MouseEvent) => {
  e.preventDefault();
  goTo(target);
};
const delay = (k: number) => ({ ["--d" as string]: k }) as CSSProperties;
// the homepage's "What we make" section, where all three products are shown
const ALL = "/#plant";

/**
 * Elements marked `.rv` inside the section rise in once they are on screen. Watched by an
 * IntersectionObserver rather than pre-measured scroll positions, so they always show.
 */
function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add("rv-on");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }),
      { threshold: 0.15 },
    );
    el.querySelectorAll(".rv").forEach((t) => io.observe(t));
    return () => {
      io.disconnect();
      el.classList.remove("rv-on");
    };
  }, [ref]);
}

export function ProductPage({ slug, onContact }: { slug: string; onContact: () => void }) {
  const i = location.cards.findIndex((c) => c.slug === slug);
  if (i < 0) return null;
  const card = location.cards[i];
  return (
    <>
      <ProductHero card={card} i={i} onContact={onContact} />
      <ProductOverview card={card} />
      <ProductUses card={card} />
      <ProductSteps card={card} />
      <ProductMore slug={slug} />
    </>
  );
}

function ProductHero({ card, i, onContact }: { card: Card; i: number; onContact: () => void }) {
  const ref = useRef<HTMLElement>(null);
  // white, like the overview under it: the header is navy over it
  useHeaderTheme(ref, "light");
  return (
    <section className="pd-hero" ref={ref} id="top" data-theme="light">
      {/* the product on a soft shadow, with its number large and faint behind it */}
      <div className="pd-hero__stage">
        <span className="pd-hero__num" aria-hidden="true">
          {num(i)}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pd-hero__product" src={card.product} alt={card.title.join(" ")} draggable={false} decoding="async" />
      </div>
      <div className="pd-hero__in">
        <p className="t-small pd-hero__kicker">
          <Link prefetch={false} href={ALL} onClick={go(ALL)}>
            {productPage.kicker}
          </Link>
          <span aria-hidden="true"> / </span>
          {num(i)}
        </p>
        <h1 className="t-h1 pd-hero__title">
          {card.title.map((l, k) => (
            <span className="phead__line" key={k} style={{ ["--i" as string]: k }}>
              <span>{l}</span>
            </span>
          ))}
        </h1>
        <p className="t-text pd-hero__text">{card.text}</p>
        <div className="pd-hero__actions">
          <button className="btn-bite" onClick={onContact}>
            {productPage.quote}
          </button>
          <Link prefetch={false} href={ALL} className="pd-link t-small" onClick={go(ALL)}>
            {productPage.all} <Arrow />
          </Link>
        </div>
      </div>
      <dl className="pd-hero__specs">
        {card.specs.map((sp) => (
          <div key={sp.label}>
            <dt className="t-small">{sp.label}</dt>
            <dd className="t-text">{sp.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ProductOverview({ card }: { card: Card }) {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "light");
  useReveal(ref);
  return (
    <section className="pd-over" ref={ref} data-theme="light">
      <p className="t-small t-grey pd-label rv">{productPage.overview}</p>
      <p className="t-h3 pd-over__statement rv">{card.page.statement}</p>
      <div className="pd-over__cols">
        <p className="pd-over__intro rv">{card.page.intro}</p>
        <div className="rv" style={delay(1)}>
          <p className="t-small t-grey pd-label">{productPage.specs}</p>
          <dl className="pd-specs">
            {[...card.specs, ...card.page.specs].map((sp) => (
              <div key={sp.label}>
                <dt className="t-small t-grey">{sp.label}</dt>
                <dd>{sp.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function ProductUses({ card }: { card: Card }) {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useReveal(ref);
  return (
    <section className="pd-uses pd-dark" ref={ref} data-theme="dark">
      <h2 className="t-h3 pd-title rv">{productPage.uses}</h2>
      <ul className="pd-uses__list">
        {card.page.uses.map((u, k) => (
          <li className="pd-use rv" key={u.title} style={delay(k)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="pd-use__img" src={u.img} alt="" draggable={false} loading="lazy" decoding="async" />
            <span className="t-small pd-use__num">{num(k)}</span>
            <div className="pd-use__in">
              <h3 className="pd-use__title">{u.title}</h3>
              <p className="pd-use__text">{u.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProductSteps({ card }: { card: Card }) {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "light");
  useReveal(ref);
  return (
    <section className="pd-steps" ref={ref} data-theme="light">
      <div className="pd-steps__head rv">
        <h2 className="t-h3 pd-title">{productPage.steps}</h2>
        <Link prefetch={false} href="/technology" className="pd-link t-small" onClick={go("/technology")}>
          {productPage.process} <Arrow />
        </Link>
      </div>
      {/* from the tyre to this page's product: each stage leads on to the next */}
      <ol className="pd-steps__list">
        {card.page.steps.map((s, k) => (
          <li className="pd-step rv" key={s.title} style={delay(k * 2)}>
            <div className={`pd-step__stage${s.img ? "" : " pd-step__stage--product"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.img || card.product} alt="" draggable={false} loading="lazy" decoding="async" />
              <span className="t-small pd-step__result">{s.result}</span>
            </div>
            {k < card.page.steps.length - 1 && (
              <span className="pd-step__next" aria-hidden="true">
                <Arrow />
              </span>
            )}
            <div className="pd-step__in">
              <Dot n={k + 1} className="dot--dark" />
              <div>
                <h3 className="pd-step__title">{s.title}</h3>
                <p className="pd-step__text">{s.text}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ProductMore({ slug }: { slug: string }) {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useReveal(ref);
  const others = location.cards.filter((c) => c.slug !== slug);
  return (
    <section className="pd-more pd-dark" ref={ref} data-theme="dark">
      <h2 className="t-h3 pd-title rv">{productPage.more}</h2>
      <div className="pd-more__list">
        {others.map((c, k) => {
          const href = `/products/${c.slug}`;
          return (
            <div className="rv" key={c.slug} style={delay(k)}>
              <Link prefetch={false} href={href} className="pd-card" onClick={go(href)}>
                <span className="pd-card__stage">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="pd-card__img" src={c.product} alt="" draggable={false} loading="lazy" decoding="async" />
                </span>
                <span className="pd-card__foot">
                  <span className="pd-card__title">{c.title.join(" ")}</span>
                  <span className="roundbtn roundbtn--white">
                    <Arrow />
                  </span>
                </span>
                <span className="pd-card__text">{c.text}</span>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
