"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DISHES, cutout } from "@/lib/dishes";
import { reducedMotion } from "./DishContext";

gsap.registerPlugin(ScrollTrigger);

function Lamp({ x, delay = 0 }: { x: string; delay?: number }) {
  return (
    <div className="absolute top-0 z-10 flex flex-col items-center" style={{ left: x }}>
      <div className="h-24 w-px bg-gold/70 sm:h-36" />
      <div className="h-10 w-16 rounded-t-full bg-gradient-to-b from-[#a8683a] to-[#6b3d1f] sm:h-14 sm:w-24" />
      <div className="h-3 w-12 rounded-full bg-saffron blur-[2px] sm:w-16" style={{ boxShadow: "0 0 80px 40px rgba(230,162,60,.45)", animation: `flick 3s ${delay}s ease-in-out infinite alternate` }} />
      <style>{`@keyframes flick{from{opacity:.8}to{opacity:1}}`}</style>
    </div>
  );
}

export default function Collection() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".cc-card").forEach((c) => {
        gsap.fromTo(c.querySelector(".cc-img"), { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 85%" } });
      });
      gsap.fromTo(".in-room", { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, ease: "none", scrollTrigger: { trigger: ".in-room", start: "top 90%", end: "top 30%", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  const hover = (e: React.PointerEvent<HTMLElement>, enter: boolean) => {
    const card = e.currentTarget; const img = card.querySelector(".cc-lift");
    gsap.to(img, { y: enter ? -14 : 0, scale: enter ? 1.05 : 1, duration: .4 });
    if (!enter || reducedMotion()) return;
    const box = card.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
      const s = document.createElement("span"); const col = DISHES[Number(card.dataset.i)].colors[i % 3];
      Object.assign(s.style, { position: "absolute", left: `${e.clientX - box.left}px`, top: `${e.clientY - box.top}px`, width: "5px", height: "5px", borderRadius: "50%", background: col, pointerEvents: "none" });
      card.appendChild(s);
      gsap.to(s, { x: gsap.utils.random(-70, 70), y: gsap.utils.random(-90, 10), opacity: 0, duration: .9, ease: "power2.out", onComplete: () => s.remove() });
    }
  };

  return (
    <section ref={root} aria-label="Chef's collection and interior" className="bg-charcoal">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-10">
        <h2 className="font-display text-4xl font-bold sm:text-6xl">The chef&apos;s collection</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {DISHES.map((d, i) => (
            <article key={d.id} data-i={i} onPointerEnter={(e) => hover(e, true)} onPointerLeave={(e) => hover(e, false)}
              className="cc-card gold-border relative overflow-hidden p-5" style={{ background: `radial-gradient(circle at 50% 40%, ${d.colors[0]}33, #1c1511 70%)` }}>
              <div className="cc-img">
                <div className="cc-lift"><Image src={d.image} alt={d.name} width={600} height={400} className="h-auto w-full object-contain" sizes="(max-width: 640px) 90vw, 30vw" /></div>
                <Image src={cutout(d, 3)} alt="" width={60} height={60} className="pointer-events-none absolute right-4 top-4 h-12 w-12 object-contain opacity-80" />
              </div>
              <h3 className="font-display mt-3 text-2xl font-bold" style={{ color: d.accent }}>{d.name}</h3>
              <p className="mt-1 text-sm text-cream/70">{d.ingredients.slice(0, 3).join(", ")}</p>
            </article>
          ))}
        </div>
      </div>

      {/* Restaurant interior: built from vector shapes, no photo assets */}
      <div className="in-room relative h-[85svh] overflow-hidden" style={{ background: "linear-gradient(#1a0f09 0%, #2a1a10 55%, #3a2314 55%, #20130b 100%)" }} role="img" aria-label="Illustrated restaurant interior with brass lamps and dining tables">
        <div className="jali absolute inset-0 opacity-50" />
        <div className="absolute inset-x-0 top-[55%] h-px bg-gold/30" />
        <div className="absolute inset-x-[10%] top-[18%] h-[34%] rounded-t-[999px] border border-gold/30" style={{ background: "repeating-linear-gradient(90deg, rgba(197,164,109,.08) 0 2px, transparent 2px 28px)" }} />
        <Lamp x="18%" /><Lamp x="48%" delay={.7} /><Lamp x="78%" delay={1.4} />
        {[16, 50, 84].map((x) => (
          <div key={x} className="absolute bottom-[10%] -translate-x-1/2" style={{ left: `${x}%` }}>
            <div className="mx-auto h-8 w-[26vw] max-w-[320px] rounded-[50%] copper shadow-[0_20px_40px_rgba(0,0,0,.6)]" />
            <div className="mx-auto h-16 w-3 bg-[#4a2a18]" />
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-[6%] text-center">
          <p className="font-display text-3xl text-cream sm:text-5xl">Dark teak, brass light, and a table for the evening.</p>
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,transparent,rgba(0,0,0,.55))]" />
      </div>
    </section>
  );
}
