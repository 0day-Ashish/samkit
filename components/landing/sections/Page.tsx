"use client";

import { useRef } from "react";
import { Lines, useAutoHeader, useScene } from "../ui";

/**
 * Opening block of an inner page (/about, /technology): a white stage with the
 * page title. It is a pinned scene so the first section can slide over it,
 * the same way sections stack on the homepage.
 */
export function PageHead({ title, text }: { kicker?: string; title: string[]; text: string }) {
  const ref = useRef<HTMLElement>(null);
  // white stage: dark-on-light header whenever it is what sits under the logo
  // (re-checked continuously, so scrolling back up from another section works)
  useAutoHeader(ref, []);
  useScene(ref, (tl, q) => {
    tl.to(q(".phead__in"), { y: () => -0.18 * window.innerHeight, autoAlpha: 0.15, duration: 1 }, 0);
  });
  return (
    <section className="phead scene" ref={ref} id="top" data-theme="light">
      <div className="scene__sticky">
        <div className="phead__in">
          <h1 className="t-h1 phead__title">
            {title.map((l, i) => (
              <span className="phead__line" key={i} style={{ ["--i" as string]: i }}>
                <span>{l}</span>
              </span>
            ))}
          </h1>
          <p className="t-small phead__text">
            <Lines lines={[text]} />
          </p>
        </div>
        <span className="phead__scroll t-small t-grey" aria-hidden="true">
          Scroll
        </span>
      </div>
    </section>
  );
}
