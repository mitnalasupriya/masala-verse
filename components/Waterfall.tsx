"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Particles from "./Particles";
import Liquid, { LiquidHandle } from "./Liquid";

gsap.registerPlugin(ScrollTrigger);

/** Spice waterfall: generated particles + vector liquid sweep triggered when the section enters. */
export default function Waterfall() {
  const root = useRef<HTMLElement>(null);
  const liquid = useRef<LiquidHandle>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: root.current, start: "top 55%", once: true, onEnter: () => { liquid.current?.play("#651C24", undefined, 1.6); } });
      gsap.fromTo(".wf-line", { yPercent: 120 }, { yPercent: 0, stagger: .12, ease: "power4.out", scrollTrigger: { trigger: root.current, start: "top 40%" } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className="relative grid min-h-[90svh] place-items-center overflow-hidden bg-gradient-to-b from-charcoal via-[#3a1115] to-maroon text-center" aria-label="Spice waterfall">
      <Particles colors={["#E6A23C", "#D9701C", "#B3201F", "#C5A46D"]} density={2.2} />
      <Liquid ref={liquid} fixed={false} />
      <div className="relative z-10 px-6">
        {["Every spice", "a different story."].map((t) => <div key={t} className="overflow-hidden"><p className="wf-line font-display text-5xl font-black sm:text-8xl">{t}</p></div>)}
      </div>
    </section>
  );
}
