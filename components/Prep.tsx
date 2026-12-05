"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DISHES, cutout } from "@/lib/dishes";

gsap.registerPlugin(ScrollTrigger);
const B = DISHES[0];
const STAGES = ["Basmati rice appears", "Spiced chicken enters", "Fried onions fall", "Mint leaves float", "Saffron milk pours", "The biryani assembles"];

/** Pinned, scrubbed biryani build. Scroll position drives the whole timeline, forward and back. */
export default function Prep() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add({ calm: "(prefers-reduced-motion: reduce)", full: "(prefers-reduced-motion: no-preference)" }, (c) => {
        const calm = c.conditions?.calm;
        if (calm) { gsap.set([".pr-rice", ".pr-chick", ".pr-onion", ".pr-mint", ".pr-final"], { opacity: 1, y: 0 }); gsap.set(".pr-pour", { opacity: 0 }); return; }
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "+=3600", pin: true, scrub: .8, anticipatePin: 1,
          onUpdate: (s) => { const n = Math.min(5, Math.floor(s.progress * 6)); document.querySelectorAll(".pr-label").forEach((el, i) => el.classList.toggle("opacity-100", i === n)); } } });
        tl.fromTo(".pr-rice", { scale: 0, opacity: 0, y: 40 }, { scale: 1, opacity: 1, y: 0, stagger: { amount: .6, from: "random" }, duration: 1 })
          .fromTo(".pr-chick", { x: (i) => (i % 2 ? 500 : -500), y: -200, opacity: 0, rotation: 90 }, { x: 0, y: 0, opacity: 1, rotation: 0, stagger: .2, duration: 1 })
          .fromTo(".pr-onion", { y: -600, opacity: 0, rotation: () => gsap.utils.random(-90, 90) }, { y: 0, opacity: 1, rotation: 0, stagger: { amount: .8, from: "random" }, duration: 1 })
          .fromTo(".pr-mint", { y: -120, opacity: 0, scale: .3 }, { y: 0, opacity: 1, scale: 1, stagger: .15, ease: "sine.out", duration: 1 })
          .fromTo(".pr-pour", { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, transformOrigin: "top", duration: .6 })
          .fromTo(".pr-milk", { scale: 0, opacity: 0 }, { scale: 1, opacity: .75, duration: 1 }, "<.3")
          .to(".pr-pour", { opacity: 0, duration: .3 })
          .to([".pr-rice", ".pr-chick", ".pr-onion", ".pr-mint", ".pr-milk"], { opacity: 0, duration: .6 })
          .fromTo(".pr-final", { opacity: 0, scale: .8, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 1 }, "<");
      });
    }, root);
    return () => { ctx.revert(); mm.revert(); };
  }, []);

  const grains = Array.from({ length: 90 }, (_, i) => ({ l: 50 + Math.cos(i * 2.4) * (i % 30) * 1.15, t: 52 + Math.sin(i * 2.4) * (i % 30) * .5, r: (i * 37) % 180 }));
  return (
    <section ref={root} className="relative h-svh overflow-hidden bg-charcoal" aria-label="Biryani preparation">
      <div className="jali absolute inset-0 opacity-30" />
      <h2 className="font-display absolute inset-x-0 top-[8vh] z-10 px-4 text-center text-4xl font-black leading-tight text-cream sm:text-7xl">THE SECRET IS IN EVERY LAYER</h2>
      <div className="absolute left-1/2 top-[58%] h-[46vmin] w-[78vmin] max-w-[94vw] -translate-x-1/2 -translate-y-1/2">
        <div className="copper absolute inset-0 rounded-[50%] shadow-[0_40px_80px_rgba(0,0,0,.7)]" />
        <div className="absolute inset-[5%] rounded-[50%] bg-[#0f0c0a]" />
        {grains.map((g, i) => <span key={i} className="pr-rice absolute h-[1.2vmin] w-[.45vmin] rounded-full bg-[#f6ead2]" style={{ left: `${g.l}%`, top: `${g.t}%`, transform: `rotate(${g.r}deg)` }} />)}
        {[0, 1, 2].map((i) => <Image key={i} src={cutout(B, i)} alt="" width={140} height={140} className="pr-chick absolute h-[13vmin] w-[13vmin] object-contain" style={{ left: `${30 + i * 18}%`, top: `${28 + (i % 2) * 14}%` }} />)}
        {Array.from({ length: 14 }, (_, i) => <span key={i} className="pr-onion absolute h-[.5vmin] w-[3vmin] rounded-full bg-[#7a4a1d]" style={{ left: `${22 + (i * 53) % 56}%`, top: `${22 + (i * 31) % 48}%` }} />)}
        {[6, 7, 8, 9, 10].map((n, i) => <Image key={n} src={cutout(B, n)} alt="" width={90} height={90} className="pr-mint absolute h-[8vmin] w-[8vmin] object-contain" style={{ left: `${20 + i * 15}%`, top: `${20 + ((i * 17) % 40)}%` }} />)}
        <div className="pr-milk absolute left-1/2 top-1/2 h-[60%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] opacity-0" style={{ background: "radial-gradient(ellipse, #E6A23C, #E6A23C00 70%)" }} />
        <div className="pr-pour absolute left-1/2 -top-[28vh] h-[44vh] w-[1.2vmin] -translate-x-1/2 rounded-full opacity-0" style={{ background: "linear-gradient(#FFF1DC, #E6A23C)" }} />
        <Image src={B.image} alt="Finished Royal Hyderabadi Biryani" width={1100} height={733} className="pr-final absolute -inset-[6%] h-[112%] w-[112%] object-contain opacity-0" />
      </div>
      <div className="absolute inset-x-0 bottom-[6vh] z-10 grid place-items-center text-gold">
        {STAGES.map((s, i) => <p key={s} className="pr-label font-display absolute text-xl opacity-0 transition-opacity duration-300 sm:text-3xl">{s}</p>)}
      </div>
    </section>
  );
}
