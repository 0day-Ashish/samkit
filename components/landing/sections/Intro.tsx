"use client";

import { useLayoutEffect, useRef } from "react";
import { hero, idea, stats } from "../content";
import { heroBrand } from "../Chrome";
import { gsap, ScrollTrigger, scrollToTarget, u } from "../scroll";
import { Arrow, Dot, Lines, Ph, useHeaderTheme, useScene } from "../ui";

/* =========================================================================
   HERO — white band + logo block collapse into the header, image pans up
   ========================================================================= */

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useScene(
    ref,
    (tl, q) => {
      const imgTravel = () => -(q(".hero__img")[0] as HTMLElement).offsetHeight + window.innerHeight;
      tl.fromTo(q(".hero__band"), { height: () => 212 * u() }, { height: 0, duration: 0.3, ease: "power1.inOut" }, 0)
        .fromTo(q(".hero__block"), { height: () => 312 * u() }, { height: () => 50 * u(), duration: 0.3, ease: "power1.inOut" }, 0)
        .fromTo(q(".hero__tagline"), { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: () => -40 * u(), duration: 0.12 }, 0.03)
        .fromTo(q(".hero__badge"), { autoAlpha: 0, y: () => 60 * u() }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.12)
        .fromTo(q(".hero__info"), { autoAlpha: 0, y: () => 40 * u() }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.15)
        .fromTo(q(".hero__img"), { scale: 1.08, y: 0 }, { scale: 1, y: () => -0.06 * window.innerHeight, duration: 0.3 }, 0)
        .to(q(".hero__block"), { xPercent: -101, duration: 0.1, ease: "power2.in" }, 0.3)
        .to(q(".hero__img"), { y: imgTravel, duration: 0.7 }, 0.3)
        .to(q(".hero__badge, .hero__info"), { y: () => -0.55 * window.innerHeight, duration: 0.7 }, 0.3)
        .to(q(".hero__badge, .hero__info"), { autoAlpha: 0, duration: 0.15 }, 0.7);
    },
    [0.3],
  );

  // logo + header colours are driven by the hero only after the preloader hands over
  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const el = ref.current;
    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          const html = document.documentElement;
          if (p < 0.6) {
            html.dataset.header = p < 0.27 ? "light" : "dark";
            html.dataset.logo = p < 0.33 ? "light" : "dark";
          }
        },
        onLeaveBack: () => {
          document.documentElement.dataset.header = "light";
          document.documentElement.dataset.logo = "light";
        },
      });
      gsap.fromTo(
        ".brand",
        { x: () => heroBrand().x, y: () => heroBrand().y, scale: () => heroBrand().scale },
        {
          x: 0,
          y: 0,
          scale: 1,
          ease: "power1.inOut",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${(el.offsetHeight - window.innerHeight) * 0.3}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
      return () => st.kill();
    });
    return () => ctx.revert();
  }, [ready]);

  return (
    <section className="hero scene" ref={ref} id="top" data-theme="dark">
      <h1 className="sr-only">{hero.tagline.join(" ")}</h1>
      <div className="scene__sticky">
        <Ph pic={hero.image} className="hero__img" />
        <div className="hero__badge">
          <span className="t-small">{hero.badgeLabel}</span>
          <b>{hero.badgeValue}</b>
        </div>
        <p className="hero__info t-small">{hero.info}</p>
        <p className="hero__tagline t-lead">
          <Lines lines={hero.tagline} />
        </p>
        <div className="hero__band" />
        <div className="hero__block">
          <button className="hero__down" aria-label="Scroll down" onClick={() => scrollToTarget("#about")}>
            <Arrow dir="down" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   IDEA — notched navy panel slides over the hero; big statement + 3D object
   ========================================================================= */

export function Idea() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");

  useLayoutEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      gsap.fromTo(
        q(".idea__obj"),
        { rotate: -14, scale: 0.86, yPercent: 8 },
        { rotate: 22, scale: 1.08, yPercent: -10, ease: "none", scrollTrigger: { trigger: q(".idea__body")[0], start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.fromTo(q(".idea__obj"), { autoAlpha: 0.0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { trigger: q(".idea__body")[0], start: "top 80%", end: "top 20%", scrub: true } });
      q(".idea__line").forEach((line) => {
        gsap.fromTo(line, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: line, start: "top 98%", end: "top 70%", scrub: true } });
      });
      gsap.fromTo(q(".idea__small"), { y: () => 80 * u(), autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: q(".idea__small")[0], start: "top 100%", end: "top 70%", scrub: true } });
      q(".idea__pic").forEach((pic, i) => {
        gsap.fromTo(
          pic.querySelector(".ph"),
          { scale: 1.3, yPercent: -8 },
          { scale: 1, yPercent: 8, ease: "none", scrollTrigger: { trigger: pic, start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.fromTo(pic, { y: () => (i ? 160 : 60) * u() }, { y: 0, ease: "none", scrollTrigger: { trigger: pic, start: "top bottom", end: "top 30%", scrub: true } });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const words = idea.big.split(" ");
  // simple line chunks so each line can be revealed (approx. 5 words per line at this size)
  const chunks: string[] = [];
  const first = 3;
  chunks.push(words.slice(0, first).join(" "));
  for (let i = first; i < words.length; i += 6) chunks.push(words.slice(i, i + 6).join(" "));

  return (
    <section className="idea under" ref={ref} id="about" data-theme="dark">
      <div className="idea__head">
        <p className="t-small idea__label">
          <Lines lines={idea.label} />
        </p>
        <Dot n={idea.num} className="idea__dot" />
      </div>
      <div className="idea__body">
        <div className="idea__objwrap">
          <div className="idea__objsticky">
            <div className="idea__obj">
              <Ph pic={idea.object} className="idea__objimg" />
            </div>
          </div>
        </div>
        <p className="t-h3 idea__big">
          {chunks.map((c, i) => (
            <span key={i} className={`idea__line ${i === 0 ? "idea__line--first" : ""}`}>
              {c}{" "}
            </span>
          ))}
        </p>
        <p className="t-small idea__small">{idea.small}</p>
      </div>
      <div className="idea__imgs">
        {idea.images.map((p, i) => (
          <div className="idea__pic" key={i}>
            <Ph pic={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================================
   STATS — pinned dark render, three figures roll through
   ========================================================================= */

export function Stats() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  const n = stats.items.length;

  useScene(
    ref,
    (tl, q) => {
      tl.fromTo(q(".stats__img"), { scale: 1.3, xPercent: -3 }, { scale: 1, xPercent: 3, duration: 1 }, 0);
      tl.fromTo(q(".stats__fill"), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
      // every move is an explicit fromTo, so the state depends only on scroll position
      // (open-ended .to() tweens record lazy start values and can leave two rows stacked on fast scrubs)
      const IN = { duration: 0.1, stagger: 0.015, ease: "power2.out", immediateRender: false };
      const OUT = { duration: 0.1, stagger: 0.015, ease: "power2.in", immediateRender: false };
      for (let i = 0; i < n; i++) {
        const spans = q(`.stats__item[data-i='${i}'] .stats__mask > span`);
        // y: 0 drops the CSS translateY(110%) that GSAP would otherwise keep as a fixed px offset
        gsap.set(spans, { y: 0, yPercent: 110 });
        const inAt = i === 0 ? 0 : 0.22 + (i - 1) * 0.33 + 0.1;
        tl.fromTo(spans, { yPercent: 110 }, { yPercent: 0, ...IN }, inAt);
        if (i < n - 1) tl.fromTo(spans, { yPercent: 0 }, { yPercent: -110, ...OUT }, 0.22 + i * 0.33);
      }
    },
    [0.12, 0.47, 0.82],
  );

  return (
    <section className="stats scene under" ref={ref} data-theme="dark">
      <h2 className="sr-only">Facts</h2>
      <div className="scene__sticky">
        <Ph pic={stats.image} className="stats__img" />
        <div className="stats__shade" />
        <div className="stats__ui">
          <div className="stats__line">
            <i className="stats__fill" />
          </div>
          {stats.items.map((it, i) => (
            <div className="stats__item" data-i={i} key={i}>
              <div className="stats__mask stats__label t-text">
                <span>{it.label}</span>
              </div>
              {it.side && (
                <div className="stats__mask stats__side t-text">
                  <span>{it.side}</span>
                </div>
              )}
              <div className="stats__mask stats__value">
                <span>{it.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

