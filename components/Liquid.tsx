"use client";
import { forwardRef, useImperativeHandle, useRef } from "react";
import gsap from "gsap";

export type LiquidHandle = { play: (color: string, onCovered?: () => void, dur?: number) => gsap.core.Timeline };

/** Full-screen generated liquid wipe: a sine-wave edge sweeps down to cover, then off. Pure vector, never a stretched image. */
const Liquid = forwardRef<LiquidHandle, { fixed?: boolean }>(function Liquid({ fixed = true }, ref) {
  const path = useRef<SVGPathElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const state = useRef({ top: -1, bottom: -1, t: 0 });

  const render = () => {
    const { top, bottom, t } = state.current;
    const W = 100, H = 100; const pts = 24; let d = "";
    const edge = (p: number, ph: number) => p * (H + 40) - 20;
    const wave = (i: number, p: number) => Math.sin(i * .55 + t * 5) * 5 * Math.sin(Math.min(Math.max(p, 0), 1) * Math.PI) + Math.sin(i * 1.3 + t * 3) * 2.5;
    d = `M0 ${edge(top, 0)}`;
    for (let i = 0; i <= pts; i++) d += ` L${(i / pts) * W} ${edge(top, 0) + wave(i, top)}`;
    for (let i = pts; i >= 0; i--) d += ` L${(i / pts) * W} ${edge(bottom, 0) + wave(i + 3, bottom)}`;
    d += " Z";
    path.current?.setAttribute("d", d);
  };

  useImperativeHandle(ref, () => ({
    play: (color, onCovered, dur = 1.2) => {
      const s = state.current; s.top = -.2; s.bottom = -.2; path.current?.setAttribute("fill", color);
      gsap.set(svg.current, { visibility: "visible" });
      const tl = gsap.timeline({ onUpdate: render, onComplete: () => { gsap.set(svg.current, { visibility: "hidden" }); } });
      tl.to(s, { bottom: 1.1, t: 1, duration: dur * .5, ease: "power2.in" })
        .to(s, { top: 0, duration: 0.01 }, "<")
        .add(() => onCovered?.())
        .to(s, { top: 1.1, t: 2, duration: dur * .5, ease: "power2.out" });
      return tl;
    },
  }));

  return (
    <svg ref={svg} aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none"
      className={`pointer-events-none ${fixed ? "fixed" : "absolute"} inset-0 z-[70] h-full w-full`} style={{ visibility: "hidden" }}>
      <path ref={path} fill="#E6A23C" />
    </svg>
  );
});
export default Liquid;
