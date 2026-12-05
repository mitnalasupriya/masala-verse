"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DISHES, cutout } from "@/lib/dishes";

gsap.registerPlugin(ScrollTrigger);

export default function Menu() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const dist = () => track.current!.scrollWidth - window.innerWidth;
        const tween = gsap.to(track.current, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: root.current, pin: true, scrub: .6, end: () => "+=" + dist(), invalidateOnRefresh: true } });
        gsap.utils.toArray<HTMLElement>(".mn-panel").forEach((p, i) => {
          ScrollTrigger.create({ trigger: p, containerAnimation: tween, start: "left 60%", end: "right 40%", onToggle: (s) => s.isActive && gsap.to(bg.current, { backgroundColor: DISHES[i].bg, duration: .8 }) });
          gsap.to(p.querySelectorAll(".mn-float"), { y: -30, rotation: 12, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut", stagger: .3 });
        });
      });
    }, root);
    return () => { ctx.revert(); mm.revert(); };
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden md:h-svh" aria-label="Signature menu">
      <div ref={bg} className="absolute inset-0" style={{ backgroundColor: DISHES[0].bg }} />
      <div className="jali absolute inset-0 opacity-30" />
      <div ref={track} className="relative flex h-full flex-col md:w-max md:flex-row">
        {DISHES.map((d, i) => (
          <article key={d.id} className={`mn-panel relative flex min-h-svh items-center gap-6 px-6 py-16 sm:px-16 md:w-[100vw] md:shrink-0 ${i % 2 ? "flex-col-reverse md:flex-row-reverse" : "flex-col md:flex-row"}`}>
            <div className="relative w-full md:w-1/2">
              <Image src={d.image} alt={d.name} width={900} height={600} className="h-auto w-full object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,.6)]" sizes="(max-width: 768px) 90vw, 45vw" />
              {[1, 4, 7].map((n, k) => <Image key={n} src={cutout(d, n)} alt="" width={90} height={90} className="mn-float absolute h-14 w-14 object-contain sm:h-20 sm:w-20" style={{ left: `${[2, 78, 44][k]}%`, top: `${[6, 12, 82][k]}%` }} />)}
            </div>
            <div className="md:w-1/2">
              <h3 className="font-display text-5xl font-black leading-[.95] sm:text-7xl lg:text-8xl" style={{ color: d.accent }}>{d.short}</h3>
              <p className="mt-5 max-w-md text-lg text-cream/80">{d.desc}</p>
              <p className="mt-4 max-w-md text-sm text-gold">{d.ingredients.join(", ")}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
