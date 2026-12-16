"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ScrollTrigger } from "./scroll";

/**
 * A 3D wheel that rolls into this box from the left, rests, then rolls out to the right, as `trigger`
 * scrolls from `start` to `end`.
 * three.js and the scene (wheelScene.ts) load only once this mounts; without WebGL the box stays empty.
 */
export function Wheel({ trigger, start, end, className = "" }: { trigger: RefObject<HTMLElement | null>; start: string; end: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    const trig = trigger.current;
    if (!host || !trig) return;
    let gone = false;
    let stop = () => {};
    import("./wheelScene").then(({ createWheel }) => {
      if (gone) return;
      let wheel: ReturnType<typeof createWheel>;
      try {
        wheel = createWheel(host);
      } catch {
        return;
      }
      const st = ScrollTrigger.create({
        trigger: trig,
        start,
        end,
        onUpdate: (self) => wheel.setProgress(self.progress),
        onRefresh: (self) => wheel.setProgress(self.progress),
      });
      wheel.setProgress(st.progress);
      let width = host.clientWidth;
      let height = host.clientHeight;
      // only re-frame when the box really changes (phones fire small height-only resizes while scrolling)
      const ro = new ResizeObserver(() => {
        if (host.clientWidth === width && Math.abs(host.clientHeight - height) < 80) return;
        width = host.clientWidth;
        height = host.clientHeight;
        wheel.resize();
      });
      ro.observe(host);
      stop = () => {
        st.kill();
        ro.disconnect();
        wheel.dispose();
      };
    });
    return () => {
      gone = true;
      stop();
    };
  }, [trigger, start, end]);
  return <div className={className} ref={ref} aria-hidden="true" />;
}
