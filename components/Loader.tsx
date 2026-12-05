"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import Particles from "./Particles";
import { reducedMotion } from "./DishContext";

export default function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fast = reducedMotion();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: onDone });
      tl.fromTo(".ld-glow", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: fast ? .1 : 1.4, ease: "power2.out" })
        .fromTo(".ld-title span", { yPercent: 110 }, { yPercent: 0, duration: fast ? .1 : .9, stagger: .05, ease: "power4.out" }, fast ? 0 : .3)
        .fromTo(".ld-tag", { opacity: 0 }, { opacity: 1, duration: .5 }, fast ? 0 : 1)
        .to(".ld-glow", { scale: 4, opacity: 0, duration: fast ? .1 : .8, ease: "power2.in" }, fast ? .2 : 1.8)
        .to(root.current, { clipPath: "circle(0% at 50% 50%)", duration: fast ? .1 : .7, ease: "power3.inOut" }, fast ? .2 : 1.9);
    }, root);
    return () => ctx.revert();
  }, [onDone]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] grid place-items-center bg-charcoal" style={{ clipPath: "circle(150% at 50% 50%)" }} role="status" aria-label="Loading MASALA VERSE">
      <Particles colors={["#E6A23C", "#D9701C", "#C5A46D", "#B3201F"]} density={1.4} />
      <div className="ld-glow absolute h-[60vmin] w-[60vmin] rounded-full" style={{ background: "radial-gradient(circle, rgba(230,162,60,.9), rgba(230,162,60,.25) 45%, transparent 70%)" }} />
      <div className="relative text-center">
        <h1 className="ld-title font-display flex overflow-hidden text-5xl font-bold tracking-[.12em] text-cream sm:text-7xl">
          {"MASALA VERSE".split("").map((c, i) => <span key={i} className="inline-block">{c === " " ? "\u00a0" : c}</span>)}
        </h1>
        <p className="ld-tag mt-4 text-sm tracking-[.3em] text-gold">Every Spice. A Different Story.</p>
      </div>
    </div>
  );
}
