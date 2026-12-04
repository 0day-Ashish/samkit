"use client";

import { useCallback, useEffect, useState } from "react";
import { Brand, Contact, Cookie, Header, Menu, Preloader } from "./Chrome";
import { initScroll, ScrollTrigger } from "./scroll";
import { Hero, Idea } from "./sections/Intro";
import { Applications, Closer, Location, MapScene, Plan } from "./sections/Plant";
import { Comfort, Products, Rnd, RndMore } from "./sections/Products";
import { Footer, TechMore, Technology } from "./sections/Tech";

export default function Landing() {
  const [ready, setReady] = useState(false);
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
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("orientationchange", onResize);
    return () => window.removeEventListener("orientationchange", onResize);
  }, [ready]);

  const openContact = useCallback(() => setContactOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeContact = useCallback(() => setContactOpen(false), []);

  return (
    <>
      <Preloader onDone={done} />
      <Header onMenu={() => setMenuOpen(true)} onContact={openContact} />
      <Brand />
      <main className="page">
        <Hero ready={ready} />
        <Idea />
        <Location />
        <Closer />
        <MapScene />
        <Applications />
        <Plan />
        <Products />
        <Rnd />
        <RndMore />
        <Comfort />
        <Technology />
        <TechMore />
      </main>
      <Footer onContact={openContact} />
      <Menu open={menuOpen} onClose={closeMenu} onContact={openContact} />
      <Contact open={contactOpen} onClose={closeContact} />
      <Cookie show={ready} />
    </>
  );
}
