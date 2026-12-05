"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { DISHES, cutout, mod } from "@/lib/dishes";
import { reducedMotion, useDish } from "./DishContext";
import Particles, { ParticleHandle } from "./Particles";
import Liquid, { LiquidHandle } from "./Liquid";

gsap.registerPlugin(Draggable);
const N = DISHES.length;

export default function Hero({ ready }: { ready: boolean }) {
  const { index, dish, setIndex } = useDish();
  const stage = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const rot = useRef({ v: 0 });            // continuous rotation in dish units
  const busy = useRef(false);               // blocks overlapping transitions
  const parts = useRef<ParticleHandle>(null);
  const liquid = useRef<LiquidHandle>(null);
  const floaters = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const [serving, setServing] = useState(false);
  const lastAct = useRef(0);                // time of the last manual interaction
  const hovering = useRef(false);

  const layout = useCallback(() => {
    const el = stage.current; if (!el) return;
    const w = el.clientWidth, h = el.clientHeight;
    const rx = w * (w < 700 ? .34 : .36), ry = h * .2;
    el.querySelectorAll<HTMLElement>("[data-plate]").forEach((p) => {
      const i = Number(p.dataset.plate);
      const a = ((i - rot.current.v) / N) * Math.PI * 2;   // 0 = front
      const depth = (Math.cos(a) + 1) / 2;                   // 1 front, 0 back
      const s = 0.38 + depth * 0.82;
      gsap.set(p, { x: Math.sin(a) * rx, y: -Math.cos(a) * ry + ry * .6, scale: s, zIndex: Math.round(depth * 100), opacity: .45 + depth * .55, filter: `brightness(${.5 + depth * .5})` });
    });
  }, []);

  useEffect(() => { layout(); window.addEventListener("resize", layout); return () => window.removeEventListener("resize", layout); }, [layout]);

  const goTo = useCallback((target: number, dir?: 1 | -1) => {
    target = mod(target, N);
    if (busy.current || target === indexRef.current) return;
    busy.current = true;
    const cur = indexRef.current;
    let delta = mod(target - cur, N); if (delta > N / 2) delta -= N; if (dir) delta = dir * Math.abs(delta || 1);
    const next = DISHES[target];
    const fast = reducedMotion();
    const tl = gsap.timeline({ onComplete: () => { busy.current = false; rot.current.v = mod(rot.current.v, N); layout(); } });
    tl.add(() => parts.current?.burst(window.innerWidth / 2, window.innerHeight * .6, fast ? 0 : 50), 0)
      .to(".hero-float", { x: () => gsap.utils.random(-260, 260), y: () => gsap.utils.random(-180, 180), opacity: 0, rotation: () => gsap.utils.random(-180, 180), duration: fast ? .01 : .5, ease: "power2.out" }, 0)
      .to(rot.current, { v: `+=${delta}`, duration: fast ? .01 : 1.25, ease: "power3.inOut", onUpdate: layout }, 0)
      .to(".hero-info", { opacity: 0, y: 14, duration: .3 }, 0)
      .add(() => { indexRef.current = target; setIndex(target); parts.current?.setColors(next.colors); }, .55)
      .to(document.documentElement, { "--dish-bg": next.bg, "--dish-accent": next.accent, duration: 1.1, ease: "power2.inOut" }, 0.1)
      .to(".hero-info", { opacity: 1, y: 0, duration: .45 }, .75)
      .fromTo(".hero-float", { x: 0, y: 0, opacity: 0, rotation: 0, scale: .3 }, { opacity: .9, scale: 1, duration: .6, stagger: .04, ease: "back.out(1.6)" }, .8);
    if (!fast) liquid.current?.play(next.colors[0] + "cc", undefined, 1.2);
  }, [layout, setIndex]);

  const step = useCallback((d: 1 | -1) => goTo(indexRef.current + d, d), [goTo]);

  // entrance after loader
  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-plate]", { y: 400, opacity: 0, duration: reducedMotion() ? .01 : 1.2, stagger: .08, ease: "power3.out", clearProps: "none", onComplete: layout });
      gsap.from(".hero-title", { yPercent: 40, opacity: 0, duration: 1, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, [ready, layout]);

  // keyboard + drag
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (window.scrollY > window.innerHeight * .6) return;
      if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    const proxy = document.createElement("div");
    const d = Draggable.create(proxy, { type: "x", trigger: stage.current!, onDragEnd() { const dx = this.x; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); gsap.set(proxy, { x: 0 }); } })[0];
    return () => { window.removeEventListener("keydown", key); d.kill(); };
  }, [step]);

  // autoplay: next dish every 3s. Pauses while hovering, after manual input, when scrolled away, tab hidden, or reduced motion.
  useEffect(() => {
    if (!ready || reducedMotion()) return;
    const mark = () => { lastAct.current = Date.now(); };
    window.addEventListener("keydown", mark);
    const id = window.setInterval(() => {
      if (document.hidden || hovering.current || busy.current) return;
      if (window.scrollY > window.innerHeight * .6) return;
      if (Date.now() - lastAct.current < 3000) return;
      step(1);
    }, 3000);
    return () => { window.clearInterval(id); window.removeEventListener("keydown", mark); };
  }, [ready, step]);

  // pause nothing heavy here; floaters are CSS-light. Serving interaction:
  const serve = () => {
    if (busy.current || serving) return; busy.current = true; setServing(true);
    const fast = reducedMotion();
    const tl = gsap.timeline({ onComplete: () => { busy.current = false; setServing(false); } });
    tl.set(".spoon", { x: 320, y: -200, rotation: 35, opacity: 1 })
      .to(".spoon", { x: 0, y: 40, rotation: 8, duration: fast ? .01 : .8, ease: "power2.inOut" })
      .fromTo(".bite", { opacity: 0, scale: .4, x: 0, y: 40 }, { opacity: 1, scale: 1, duration: .25 })
      .to([".spoon", ".bite"], { y: -150, x: 40, duration: fast ? .01 : .9, ease: "power2.out" })
      .add(() => parts.current?.burst(window.innerWidth / 2 + 40, window.innerHeight * .45, fast ? 0 : 36))
      .to(".bite", { rotation: 6, duration: .5, yoyo: true, repeat: 1 })
      .to([".spoon", ".bite"], { y: 40, x: 0, duration: fast ? .01 : .8, ease: "power2.inOut" })
      .to(".bite", { opacity: 0, scale: .5, duration: .25 })
      .to(".spoon", { x: 320, y: -220, opacity: 0, duration: fast ? .01 : .7, ease: "power2.in" });
  };

  return (
    <section ref={root} id="top" className="relative min-h-svh overflow-hidden" style={{ background: "radial-gradient(ellipse at 50% 70%, var(--dish-bg), #171310 75%)" }} aria-label="Signature dishes carousel"
      onPointerDown={() => { lastAct.current = Date.now(); }} onPointerEnter={() => { hovering.current = true; }} onPointerLeave={() => { hovering.current = false; }}>
      <div className="jali absolute inset-0 opacity-40" />
      <Particles ref={parts} colors={dish.colors} />
      <Liquid ref={liquid} />

      <h1 className="hero-title font-display pointer-events-none absolute inset-x-0 top-[9vh] text-center text-[16vw] font-black leading-none tracking-tight text-cream/10 select-none sm:text-[11vw]">MASALA VERSE</h1>

      <div ref={floaters} className="pointer-events-none absolute inset-0 z-[5]">
        {[0, 3, 6, 9].map((n, k) => (
          <Image key={dish.id + n} src={cutout(dish, n)} alt="" width={90} height={90} className="hero-float absolute h-14 w-14 object-contain sm:h-20 sm:w-20"
            style={{ left: `${[12, 82, 22, 74][k]}%`, top: `${[34, 38, 62, 64][k]}%` }} />
        ))}
      </div>

      <div ref={stage} className="absolute inset-x-0 top-[14vh] z-10 h-[56vh] cursor-grab touch-pan-y active:cursor-grabbing" role="group" aria-roledescription="carousel">
        {DISHES.map((d, i) => (
          <button key={d.id} data-plate={i} onClick={() => goTo(i)} aria-label={`Select ${d.name}`}
            className="absolute left-1/2 top-1/2 -ml-[min(23vw,170px)] -mt-[min(16vw,115px)] w-[min(46vw,340px)] bg-transparent p-0">
            <Image src={d.image} alt={d.name} width={680} height={453} priority={i < 2} draggable={false} className="pointer-events-none h-auto w-full select-none object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,.55)]" sizes="(max-width: 768px) 46vw, 340px" />
          </button>
        ))}
        {/* serving overlay, centred on the front plate */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[200] h-0 w-0">
          <svg className="spoon absolute -left-10 -top-24 opacity-0" width="190" height="90" viewBox="0 0 190 90" aria-hidden>
            <defs><linearGradient id="brass" x1="0" x2="1"><stop offset="0" stopColor="#8a4f2b" /><stop offset=".5" stopColor="#E6C48A" /><stop offset="1" stopColor="#8a4f2b" /></linearGradient></defs>
            <rect x="60" y="38" width="130" height="8" rx="4" fill="url(#brass)" transform="rotate(-8 60 42)" />
            <ellipse cx="38" cy="50" rx="38" ry="22" fill="url(#brass)" />
            <ellipse cx="38" cy="47" rx="30" ry="15" fill="#3b2316" opacity=".5" />
          </svg>
          <Image className="bite absolute -left-10 -top-20 h-16 w-16 object-contain opacity-0" src={cutout(dish, 0)} alt="" width={64} height={64} />
        </div>
      </div>

      <div className="hero-info absolute inset-x-0 bottom-0 z-20 grid gap-4 px-5 pb-8 text-center sm:px-12">
        <div className="mx-auto max-w-2xl">
          <p className="text-xs tracking-[.3em]" style={{ color: dish.accent }}>{String(index + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</p>
          <h2 className="font-display mt-1 text-3xl font-bold sm:text-5xl" aria-live="polite">{dish.name}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-cream/75 sm:text-base">{dish.desc}</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {dish.ingredients.map((g) => <li key={g} className="rounded-full border border-gold/40 px-3 py-1 text-xs text-gold">{g}</li>)}
          </ul>
        </div>
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => step(-1)} aria-label="Previous dish" className="grid h-12 w-12 place-items-center rounded-full border border-gold/60 text-xl text-gold transition hover:bg-gold hover:text-charcoal">‹</button>
          <button onClick={serve} disabled={serving} className="rounded-full bg-saffron px-6 py-3 text-sm font-semibold text-charcoal transition hover:scale-105 disabled:opacity-50">Take a bite</button>
          <button onClick={() => step(1)} aria-label="Next dish" className="grid h-12 w-12 place-items-center rounded-full border border-gold/60 text-xl text-gold transition hover:bg-gold hover:text-charcoal">›</button>
        </div>
      </div>
    </section>
  );
}