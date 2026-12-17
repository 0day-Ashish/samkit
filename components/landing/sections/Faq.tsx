"use client";

import { useEffect, useRef, useState } from "react";
import { faq } from "../content";
import { ScrollTrigger } from "../scroll";
import { Dot, Lines, Panel, Plus, useAutoHeader } from "../ui";

/* =========================================================================
   FAQ — a white box slides over the vision box: the numbered title set like
   "What we make", an accordion of questions (one open at a time), and a way
   to the contact form for anything else
   ========================================================================= */

export function Faq({ onContact }: { onContact: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  // white header over the graphite around the box, navy over the box
  useAutoHeader(ref, [".faq"], [".faq__box"]);

  // an answer opening or closing changes the page's height: once it has settled,
  // re-measure the scroll scenes below (the banner and the footer)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let h = el.offsetHeight;
    let t: ReturnType<typeof setTimeout> | undefined;
    const ro = new ResizeObserver(() => {
      if (el.offsetHeight === h) return;
      h = el.offsetHeight;
      clearTimeout(t);
      t = setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, []);

  return (
    <section className="faq under" ref={ref} id="faq" data-theme="dark">
      <Panel side="right" tab="0px" theme="light" className="faq__box">
        <p className="t-small t-grey faq__label">
          <Lines lines={faq.label} />
        </p>
        <div className="faq__head">
          <Dot n={faq.num} className="faq__dot dot--dark" />
          <h2 className="t-h1 faq__title">{faq.title}</h2>
        </div>
        <ul className="faq__list">
          {faq.items.map((it, i) => {
            const on = open === i;
            return (
              <li className={`faq__item ${on ? "is-open" : ""}`} key={i}>
                <h3 className="faq__q">
                  <button
                    type="button"
                    className="faq__btn"
                    id={`faq-q-${i}`}
                    aria-expanded={on}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(on ? -1 : i)}
                  >
                    <span className="t-small t-grey faq__n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="faq__qtext">{it.q}</span>
                    <span className="roundbtn faq__icon">
                      <Plus />
                    </span>
                  </button>
                </h3>
                <div className="faq__a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                  <div className="faq__ain">
                    <p className="t-text faq__atext">{it.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="faq__more">
          <p className="t-text">
            <Lines lines={faq.more} />
          </p>
          <button type="button" className="btn-bite faq__cta" onClick={onContact}>
            {faq.cta}
          </button>
        </div>
      </Panel>
    </section>
  );
}
