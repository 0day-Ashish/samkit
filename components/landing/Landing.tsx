"use client";

import { useCallback, useEffect, useState } from "react";
import { Brand, CallUs, Contact, Cookie, Header, Menu, Preloader } from "./Chrome";
import { pages } from "./content";
import { initScroll, ScrollTrigger, scrollToTarget } from "./scroll";
import { Faq } from "./sections/Faq";
import { Founders, Hero, Idea } from "./sections/Intro";
import { PageHead } from "./sections/Page";
import { Closer, Location, Plan } from "./sections/Plant";
import { ProductPage } from "./sections/Product";
import { Comfort, Rnd, RndMore } from "./sections/Products";
import { Footer, TechMore, Technology } from "./sections/Tech";

export type PageId = "home" | "about" | "technology" | "product";

/**
 * The site shell (header, menu, contact panel, smooth scroll, footer) around
 * one page's sections. The homepage is the short tour — intro, the founders' message,
 * products, the closer and vision box, FAQ, contacts; the deeper material lives on /about and
 * /technology, and each product has its own page (/products/<slug>, with `product` its slug).
 * Only the homepage plays the preloader.
 */
export default function Landing({ page = "home", product = "" }: { page?: PageId; product?: string }) {
  const home = page === "home";
  const [ready, setReady] = useState(!home);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    initScroll();
  }, []);

  const done = useCallback(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const lenis = initScroll();
    lenis.start();
    ScrollTrigger.refresh();
    // arriving from another page with a section in the URL (e.g. /#products)
    const hash = window.location.hash;
    const t = hash && document.querySelector(hash) ? setTimeout(() => scrollToTarget(hash), 400) : undefined;
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("orientationchange", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("orientationchange", onResize);
    };
  }, [ready]);

  const openContact = useCallback(() => setContactOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeContact = useCallback(() => setContactOpen(false), []);

  return (
    <>
      {home && <Preloader onDone={done} />}
      <Header onMenu={() => setMenuOpen(true)} onContact={openContact} />
      <Brand />
      <main className="page">
        {home && (
          <>
            <Hero ready={ready} />
            <Idea />
            <Founders />
            <Location />
            <Closer />
            <Faq onContact={openContact} />
            <TechMore flow />
          </>
        )}
        {page === "about" && (
          <>
            <PageHead {...pages.about} />
            <Rnd />
            <RndMore />
            <Comfort />
            <TechMore flow />
          </>
        )}
        {page === "product" && (
          <>
            <ProductPage slug={product} onContact={openContact} />
            <TechMore flow />
          </>
        )}
        {page === "technology" && (
          <>
            <PageHead {...pages.technology} />
            <Plan />
            <Technology />
            <TechMore />
          </>
        )}
      </main>
      <Footer onContact={openContact} />
      <Menu open={menuOpen} onClose={closeMenu} onContact={openContact} />
      <Contact open={contactOpen} onClose={closeContact} />
      <Cookie show={ready} />
      <CallUs show={ready} />
    </>
  );
}
