"use client";

import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
// Phones: the address bar showing/hiding fires resize events — don't re-measure
// every scene for that (it causes jumps mid-scroll).
ScrollTrigger.config({ ignoreMobileResize: true });

/** The easing used on every transition of the reference site. */
export const EASE = "cubic-bezier(.7,0,.3,1)";
gsap.registerEase?.("site", (p: number) => {
  // cubic-bezier(.7,0,.3,1) approximated with a symmetric power curve
  return p < 0.5 ? 0.5 * Math.pow(2 * p, 3.2) : 1 - 0.5 * Math.pow(2 * (1 - p), 3.2);
});

let lenis: Lenis | null = null;

/** 1 design pixel (layout is drawn on a 1440 canvas, 720 on phones) — mirrors `--u` in CSS. */
export const u = () => (typeof window === "undefined" ? 1 : window.innerWidth / (window.innerWidth < 768 ? 720 : 1440));

/**
 * Gravity wells: scroll positions where a scene is "at rest" (a panel fully in,
 * a stat fully shown...). Near a well, wheel input is damped so the page
 * settles there — the slightly magnetic feel of the reference site.
 */
type Well = { st: ScrollTrigger; at: number };
const wells: Well[] = [];

export function addWells(st: ScrollTrigger, fractions: number[]) {
  fractions.forEach((at) => wells.push({ st, at }));
  return () => {
    for (let i = wells.length - 1; i >= 0; i--) if (wells[i].st === st) wells.splice(i, 1);
  };
}

/**
 * `--settle` (CSS, 1 unless set): scenes are shorter on phones, and the next section still covers their
 * last screen of scroll, so there the scene plays out in the first 1/settle of its scroll.
 */
export const settleOf = (el: Element) => Number(getComputedStyle(el).getPropertyValue("--settle")) || 1;

function wellFactor(y: number) {
  const vh = window.innerHeight;
  const radius = vh * 0.45;
  let f = 1;
  for (const w of wells) {
    const pos = w.st.start + (w.st.end - w.st.start) * w.at;
    const d = Math.abs(y - pos);
    if (d < radius) {
      const k = 0.38 + 0.62 * Math.pow(d / radius, 1.4);
      if (k < f) f = k;
    }
  }
  return f;
}

export function initScroll() {
  if (lenis) return lenis;
  lenis = new Lenis({
    lerp: 0.1,
    wheelMultiplier: 1,
    smoothWheel: true,
    // Phones: run touch scrolling through Lenis too, so the scrubbed scenes and
    // the page move in the same frame (native touch scroll runs on another
    // thread and the animations visibly trail it).
    syncTouch: true,
    syncTouchLerp: 0.09,
    touchInertiaExponent: 1.7,
    // a swipe carries the page a little further than the finger, so the long scenes take fewer swipes
    touchMultiplier: 1.25,
    virtualScroll: (data) => {
      // the wells are for the wheel only: under a finger they would just make the page feel stuck
      if (!lenis || data.event.type.startsWith("touch")) return true;
      const f = wellFactor(lenis.targetScroll);
      data.deltaY *= f;
      return true;
    },
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  return lenis;
}

export function getLenis() {
  return lenis;
}

export function scrollToTarget(target: string | number, immediate = false) {
  if (!lenis) return;
  let to = target;
  if (typeof target === "string") {
    const el = document.querySelector<HTMLElement>(target);
    if (!el) return;
    // pinned scenes start empty: `data-rest` (0..1 of the scene's scroll) is where their content is fully in
    const rest = Number(el.dataset.rest ?? 0) / settleOf(el);
    to = el.getBoundingClientRect().top + window.scrollY + rest * (el.offsetHeight - window.innerHeight);
  }
  lenis.scrollTo(to, { duration: immediate ? 0 : 2.2, immediate, easing: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2) });
}

/**
 * Follow a site link: "/#id" scrolls when already on the homepage, the
 * current page's own path scrolls to the top, anything else loads the page.
 * Links that use it set prefetch={false}: they always do a full page load, so a prefetch
 * would only be fetched and thrown away.
 */
export function goTo(target: string) {
  const here = window.location.pathname;
  const [path, hash] = target.split("#");
  if ((path || "/") === here) {
    scrollToTarget(hash ? `#${hash}` : 0);
    return;
  }
  window.location.href = target;
}

export { gsap, ScrollTrigger };
