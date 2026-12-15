"use client";

import { useLayoutEffect, useRef } from "react";
import { hero, idea } from "../content";
import { heroBand, heroLogoY } from "../Chrome";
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
      // the band shrinks to the header row's height (as .brand's CSS sets it), so the lettering stays on white
      tl.fromTo(q(".hero__block"), { height: () => heroBand() }, { height: () => Math.max(44, 50 * u()), duration: 0.3, ease: "power1.inOut" }, 0)
        .fromTo(q(".hero__down"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.08 }, 0)
        .fromTo(q(".hero__tagline"), { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: () => -40 * u(), duration: 0.12 }, 0.03)
        .fromTo(q(".hero__info"), { autoAlpha: 0, y: () => 40 * u() }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.15)
        .fromTo(q(".hero__img"), { scale: 1.08, y: 0 }, { scale: 1, y: () => -0.06 * window.innerHeight, duration: 0.3 }, 0)
        .to(q(".hero__block"), { xPercent: -101, duration: 0.1, ease: "power2.in" }, 0.3)
        .to(q(".hero__img"), { y: imgTravel, duration: 0.7 }, 0.3)
        .to(q(".hero__info"), { y: () => -0.55 * window.innerHeight, duration: 0.7 }, 0.3)
        .to(q(".hero__info"), { autoAlpha: 0, duration: 0.15 }, 0.7);
    },
    [0.3],
  );

  // the logo and the header colours are driven by the hero only after the preloader hands over
  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const el = ref.current;
    // the dark lettering is shown only where the white band is behind it: the band slides off to the
    // left (and on phones is shorter than the lettering), so the lettering turns white right at its edges
    const paintLogo = (p: number) => {
      const dark = document.querySelector<HTMLElement>(".brand__img--light");
      if (!dark) return;
      if (p >= 0.6) {
        dark.style.clipPath = "";
        return;
      }
      const band = el.querySelector(".hero__block")?.getBoundingClientRect();
      const brand = document.querySelector(".brand")?.getBoundingClientRect();
      if (!band || !brand) return;
      const cx = Math.min(1, Math.max(0, (band.right - brand.left) / brand.width));
      const cy = Math.min(1, Math.max(0, (band.bottom - brand.top) / brand.height));
      document.documentElement.dataset.logo = cx > 0 && cy > 0 ? "light" : "dark";
      dark.style.clipPath = cx < 1 || cy < 1 ? `inset(0 ${(1 - cx) * 100}% ${(1 - cy) * 100}% 0)` : "";
    };
    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          if (p < 0.6) document.documentElement.dataset.header = p < 0.27 ? "light" : "dark";
          // read the band once every trigger has updated: scrolling up, this one runs before the scene's
          queueMicrotask(() => paintLogo(p));
        },
        onLeaveBack: () => {
          document.documentElement.dataset.header = "light";
          document.documentElement.dataset.logo = "light";
        },
      });
      // the band shrinks into the header over the first 30% of the hero (the scene's timeline): the
      // lettering rises with it, on the same curve so it stays on white, and the mark is pushed up
      // and off the screen ahead of it
      const lift = { trigger: el, start: "top top", end: () => `+=${0.3 * (el.offsetHeight - window.innerHeight)}`, scrub: true, invalidateOnRefresh: true };
      gsap.fromTo(".brand", { y: () => heroLogoY() }, { y: 0, ease: "power1.inOut", scrollTrigger: lift });
      gsap.fromTo(".brand__mark", { y: 0 }, { y: () => -70 * u(), ease: "power1.inOut", scrollTrigger: lift });
      return () => {
        st.kill();
        const dark = document.querySelector<HTMLElement>(".brand__img--light");
        if (dark) dark.style.clipPath = "";
      };
    });
    return () => ctx.revert();
  }, [ready]);

  return (
    <section className="hero scene" ref={ref} id="top" data-theme="dark">
      <h1 className="sr-only">{hero.tagline.join(" ")}</h1>
      <div className="scene__sticky">
        <Ph pic={hero.image} className="hero__img" label={false} />
        <p className="hero__info t-small">{hero.info}</p>
        <p className="hero__tagline t-lead">
          <Lines lines={hero.tagline} />
        </p>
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
