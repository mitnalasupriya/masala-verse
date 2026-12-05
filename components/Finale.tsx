"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DISHES } from "@/lib/dishes";
import Particles from "./Particles";

gsap.registerPlugin(ScrollTrigger);

export default function Finale() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".fn-dish", { scale: 0, opacity: 0, x: 0, y: 0 }, { scale: 1, opacity: 1, duration: 1.1, stagger: .12, ease: "back.out(1.4)", scrollTrigger: { trigger: root.current, start: "top 60%" } });
      gsap.to(".fn-ring", { rotation: 360, duration: 90, repeat: -1, ease: "none" });
      gsap.to(".fn-dish-img", { rotation: -360, duration: 90, repeat: -1, ease: "none" });
      gsap.fromTo(".fn-head", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, scrollTrigger: { trigger: ".fn-head", start: "top 85%" } });
      gsap.fromTo(".fn-brand", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: ".fn-brand", start: "top 95%" } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-gradient-to-b from-charcoal via-[#2a0e12] to-maroon" aria-label="Finale">
      <Particles colors={["#E6A23C", "#C5A46D", "#FFF1DC"]} density={1.2} />
      <div className="relative mx-auto flex min-h-svh flex-col items-center justify-center px-4 pt-24">
        <div className="relative aspect-square w-[min(96vw,760px)]">
          <div className="copper absolute inset-[6%] rounded-full shadow-[0_50px_120px_rgba(0,0,0,.8)]" />
          <div className="absolute inset-[10%] rounded-full bg-[#1a120d]" />
          <div className="fn-ring absolute inset-0">
            {DISHES.map((d, i) => {
              const a = (i / 6) * Math.PI * 2;
              return (
                <div key={d.id} className="fn-dish absolute h-[34%] w-[34%]" style={{ left: `${33 + Math.sin(a) * 31}%`, top: `${33 - Math.cos(a) * 31}%` }}>
                  <Image src={d.image} alt={d.name} width={400} height={267} className="fn-dish-img h-full w-full object-contain drop-shadow-[0_12px_14px_rgba(0,0,0,.6)]" />
                </div>
              );
            })}
          </div>
          {[15, 50, 80].map((l, k) => <span key={l} className="steam" style={{ left: `${l}%`, top: "40%", animationDelay: `${k}s` }} />)}
        </div>
        <h2 className="fn-head font-display mt-10 max-w-4xl text-center text-4xl font-black text-cream sm:text-6xl">SIX DISHES. ONE EXTRAORDINARY EXPERIENCE.</h2>
      </div>
      <footer className="relative pb-6 pt-24 text-center">
        <p className="fn-brand font-display select-none text-[17vw] font-black leading-none tracking-tight text-transparent [-webkit-text-stroke:2px_#C5A46D]">MASALA VERSE</p>
        <p className="mt-4 text-sm tracking-[.3em] text-gold">Every Spice. A Different Story.</p>
        <p className="mt-6 text-xs text-cream/50">A fictional restaurant concept. No ordering or reservations.</p>
      </footer>
    </section>
  );
}
