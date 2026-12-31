"use client";

import { useLayoutEffect, useRef } from "react";
import { founders, hero, idea } from "../content";
import { heroBand, heroLogoY } from "../Chrome";
import { gsap, ScrollTrigger, scrollToTarget, u } from "../scroll";
import { Arrow, Dot, Lines, Panel, Ph, useHeaderTheme, useScene } from "../ui";
import { Wheel } from "../Wheel";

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
        .fromTo(q(".hero__down, .hero__note"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.08 }, 0)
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
          <p className="t-small hero__note">
            <Lines lines={hero.note} />
          </p>
          <button className="hero__down" aria-label="Scroll down" onClick={() => scrollToTarget("#about")}>
            <Arrow dir="down" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   FOUNDERS — after the products: its graphite stage slides over the last product card,
   a white box rises, the two founders' photos come up, then their short quote word by word
   ========================================================================= */

export function Founders() {
  const ref = useRef<HTMLElement>(null);
  useHeaderTheme(ref, "dark");
  useScene(
    ref,
    (tl, q) => {
      // timed in vh of scroll: the scene is 360vh, so it scrolls 260vh (shorter on phones, see the CSS), and the next section
      // starts sliding over the box for the last 100vh; the message has settled before that
      const v = (n: number) => n / 260;
      // every word starts hidden (a staggered fromTo only puts its first word in the "from" state up front)
      gsap.set(q(".fnd__line"), { yPercent: 100, autoAlpha: 0 });
      tl.fromTo(q(".fnd__panel"), { y: () => window.innerHeight * 0.75 }, { y: 0, duration: v(60), ease: "power2.out" }, 0)
        .fromTo(q(".fnd__head"), { autoAlpha: 0, y: () => 30 * u() }, { autoAlpha: 1, y: 0, duration: v(22), ease: "power2.out" }, v(26))
        .fromTo(q(".fnd__label"), { autoAlpha: 0 }, { autoAlpha: 1, duration: v(18) }, v(34))
        .fromTo(q(".fnd__person"), { autoAlpha: 0, y: () => 40 * u() }, { autoAlpha: 1, y: 0, duration: v(22), stagger: v(10), ease: "power2.out" }, v(40))
        .fromTo(q(".fnd__mark"), { autoAlpha: 0 }, { autoAlpha: 1, duration: v(14) }, v(56))
        .fromTo(q(".fnd__line"), { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: v(18), stagger: { amount: v(40) }, ease: "power2.out" }, v(60));
    },
    // the scroll slows once the whole message is in
    [124 / 260],
  );

  return (
    <section className="fnd scene under" ref={ref} id="founders" data-rest={124 / 260} data-theme="dark">
      <div className="scene__sticky">
        <Panel side="left" tab="calc(var(--u) * 710)" step="calc(var(--u) * 56)" theme="light" className="fnd__panel">
          <p className="t-small t-grey fnd__label">
            <Lines lines={founders.label} />
          </p>
          <div className="fnd__head">
            <Dot n={founders.num} className="fnd__dot dot--dark" />
            <h2 className="t-h1 fnd__title">{founders.title}</h2>
          </div>
          <div className="fnd__body">
            <ul className="fnd__people">
              {founders.people.map((p) => (
                <li className="fnd__person" key={p.name}>
                  <Ph pic={p.pic} className="fnd__photo" />
                  <span className="t-text fnd__name">{p.name}</span>
                  <span className="t-small t-grey fnd__role">{p.role}</span>
                </li>
              ))}
            </ul>
            <blockquote className="fnd__text">
              <span className="fnd__mark" aria-hidden="true">
                &ldquo;
              </span>
              <p>
                {founders.text.split(" ").map((w, i) => (
                  <span className="fnd__mask" key={i}>
                    <span className="fnd__line">{w}&nbsp;</span>
                  </span>
                ))}
              </p>
            </blockquote>
          </div>
        </Panel>
      </div>
    </section>
  );
}

/* =========================================================================
   IDEA — notched navy panel slides over the hero; big statement + a 3D tyre rolling behind it
   ========================================================================= */

export function Idea() {
  const ref = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useHeaderTheme(ref, "dark");

  useLayoutEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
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

  const photos = idea.images.filter((p) => p.img);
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
      <div className="idea__body" ref={body}>
        <div className="idea__objwrap">
          {/* held on screen (sticky, 18vh to 90vh) while the statement scrolls by: the wheel rolls in, rests and rolls out in that time */}
          <div className="idea__objsticky">
            <Wheel trigger={body} start="top 18%" end="bottom 90%" className="idea__wheel" />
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
      {/* shown once there are photos; until then the section ends right after the text */}
      {photos.length > 0 && (
        <div className="idea__imgs">
          {photos.map((p, i) => (
            <div className="idea__pic" key={i}>
              <Ph pic={p} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
