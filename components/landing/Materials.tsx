"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ScrollTrigger, settleOf } from "./scroll";

/**
 * The 3D tyre that comes apart into its raw materials as the pinned section `trigger` scrolls, from
 * `from` (0..1 of the section's scroll) to its end. three.js and the scene (materialsScene.ts) load
 * only once this mounts; without WebGL a still picture of the granules (`fallback`) takes its place.
 */
export function Materials({ trigger, from, fallback, className = "" }: { trigger: RefObject<HTMLElement | null>; from: number; fallback: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const host = ref.current;
    const trig = trigger.current;
    if (!host || !trig) return;
    let gone = false;
    let stop = () => {};
    import("./materialsScene")
      .then(({ createMaterials }) => {
        if (gone) return;
        const scene = createMaterials(host);
        let near = false;
        const settle = settleOf(trig);
        const update = (progress: number) => {
          const p = Math.min(1, progress * settle);
          scene.setProgress((p - from) / (1 - from));
          // draws only while on screen, from just before the scene is uncovered
          scene.setVisible(near && p > from - 0.04);
        };
        const st = ScrollTrigger.create({
          trigger: trig,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => update(self.progress),
          onRefresh: (self) => update(self.progress),
        });
        const io = new IntersectionObserver(([e]) => {
          near = e.isIntersecting;
          update(st.progress);
        });
        io.observe(trig);
        let width = host.clientWidth;
        let height = host.clientHeight;
        // phones fire small height-only resizes while scrolling: leave those
        const ro = new ResizeObserver(() => {
          if (host.clientWidth === width && Math.abs(host.clientHeight - height) < 80) return;
          width = host.clientWidth;
          height = host.clientHeight;
          scene.resize();
        });
        ro.observe(host);
        stop = () => {
          st.kill();
          io.disconnect();
          ro.disconnect();
          scene.dispose();
        };
      })
      .catch(() => !gone && setFailed(true));
    return () => {
      gone = true;
      stop();
    };
  }, [trigger, from]);
  return (
    <div className={className} ref={ref} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {failed && <img src={fallback} alt="" />}
    </div>
  );
}
