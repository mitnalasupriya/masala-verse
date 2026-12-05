"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { DISHES, cutout } from "@/lib/dishes";
import { reducedMotion } from "./DishContext";

gsap.registerPlugin(Flip);

// Each ingredient borrows a cutout from the supplied sheets (best available match; sheets are unlabeled).
const ING = [
  { id: "rice", label: "Basmati rice", d: 0, n: 0 }, { id: "chicken", label: "Chicken", d: 1, n: 0 },
  { id: "paneer", label: "Paneer", d: 2, n: 0 }, { id: "naan", label: "Naan", d: 3, n: 1 },
  { id: "onion", label: "Onion", d: 0, n: 3 }, { id: "tomato", label: "Tomato", d: 1, n: 4 },
  { id: "mint", label: "Mint", d: 0, n: 7 }, { id: "coriander", label: "Coriander", d: 2, n: 6 },
  { id: "spices", label: "Spices", d: 4, n: 5 }, { id: "saffron", label: "Saffron", d: 0, n: 9 },
] as const;

function result(sel: Set<string>) {
  if (sel.size === 0) return null;
  if (sel.has("rice")) return { dish: DISHES[0], name: "Your biryani" };
  if (sel.has("paneer")) return { dish: DISHES[2], name: "Your tandoori paneer" };
  if (sel.has("naan") && sel.has("chicken")) return { dish: DISHES[1], name: "Your butter chicken with naan" };
  if (sel.has("chicken")) return { dish: DISHES[4], name: "Your chicken tikka" };
  if (sel.has("naan")) return { dish: DISHES[3], name: "Your crisp flatbread plate" };
  return { dish: DISHES[1], name: "Your house masala plate" };
}

/** Visual demo only: ingredients travel on curved paths into the plate. Nothing is ordered. */
export default function Builder() {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const plate = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const busy = useRef(false);

  const toggle = (id: string, btn: HTMLElement) => {
    const next = new Set(sel);
    if (next.has(id)) { next.delete(id); setSel(next); return; }
    next.add(id); setSel(next);
    const ing = ING.find((i) => i.id === id)!; const src = cutout(DISHES[ing.d], ing.n);
    if (reducedMotion() || !plate.current) return;
    const a = btn.getBoundingClientRect(), b = plate.current.getBoundingClientRect();
    const el = document.createElement("img"); el.src = src; el.alt = "";
    Object.assign(el.style, { position: "fixed", left: "0", top: "0", width: "64px", height: "64px", objectFit: "contain", zIndex: "90", pointerEvents: "none" });
    document.body.appendChild(el);
    const p0 = { x: a.left + a.width / 2 - 32, y: a.top + a.height / 2 - 32 };
    const p2 = { x: b.left + b.width / 2 - 32 + gsap.utils.random(-50, 50), y: b.top + b.height / 2 - 32 + gsap.utils.random(-20, 20) };
    const p1 = { x: (p0.x + p2.x) / 2 + (p0.x < p2.x ? -140 : 140), y: Math.min(p0.y, p2.y) - 160 };
    const o = { t: 0 };
    gsap.to(o, { t: 1, duration: 1, ease: "power2.inOut",
      onUpdate: () => { const t = o.t, u = 1 - t; gsap.set(el, { x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y, rotation: t * 360, scale: 1 - t * .3 }); },
      onComplete: () => { el.remove(); } });
  };

  const reveal = () => {
    if (busy.current || !plate.current) return; busy.current = true;
    const state = Flip.getState(".bd-item");
    gsap.set(".bd-item", { x: 0, y: 0 });
    Flip.from(state, { duration: .6, ease: "power2.inOut", onComplete: () => { busy.current = false; } });
    gsap.fromTo(".bd-final", { opacity: 0, scale: .7, rotation: -12 }, { opacity: 1, scale: 1, rotation: 0, duration: 1, ease: "back.out(1.4)" });
  };

  const r = result(sel);
  const picked = ING.filter((i) => sel.has(i.id));
  return (
    <section ref={root} className="relative overflow-hidden bg-[#1c120d] px-5 py-24 sm:px-12" aria-label="Build your own dish">
      <div className="jali absolute inset-0 opacity-30" />
      <div className="relative mx-auto max-w-6xl">
        <h2 className="font-display text-4xl font-bold sm:text-6xl">Build your own Indian dish</h2>
        <p className="mt-2 text-cream/70">A visual demo. Pick ingredients and watch the plate come together. Nothing is ordered.</p>
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
          <ul className="grid grid-cols-2 gap-3">
            {ING.map((i) => {
              const on = sel.has(i.id);
              return (
                <li key={i.id}><button aria-pressed={on} onClick={(e) => toggle(i.id, e.currentTarget)}
                  className={`gold-border flex w-full items-center gap-3 px-3 py-2 text-left transition ${on ? "bg-saffron text-charcoal" : "bg-charcoal/60 hover:bg-maroon/50"}`}>
                  <Image src={cutout(DISHES[i.d], i.n)} alt="" width={40} height={40} className="h-10 w-10 object-contain" />{i.label}</button></li>
              );
            })}
          </ul>
          <div className="text-center">
            <div ref={plate} className="relative mx-auto aspect-square w-[min(80vw,460px)] rounded-full bg-[radial-gradient(circle,#2b2019_0_58%,#0e0b09_60%_100%)] shadow-[0_30px_80px_rgba(0,0,0,.7),inset_0_0_0_6px_#8a4f2b]">
              <div className="absolute inset-[12%]">
                {picked.map((i, k) => (
                  <Image key={i.id} src={cutout(DISHES[i.d], i.n)} alt={i.label} width={110} height={110} className="bd-item absolute h-[22%] w-[22%] object-contain"
                    style={{ left: `${(k * 31) % 70}%`, top: `${(k * 47) % 70}%` }} data-flip-id={i.id} />
                ))}
              </div>
              {r && sel.size >= 3 && <Image src={r.dish.image} alt={r.name} width={600} height={400} className="bd-final absolute inset-[-4%] h-[108%] w-[108%] object-contain" key={r.dish.id} />}
            </div>
            <p className="font-display mt-6 min-h-8 text-2xl text-saffron">{sel.size >= 3 && r ? r.name : sel.size ? `${sel.size} chosen. Add ${3 - sel.size > 0 ? 3 - sel.size : 0} more to plate it.` : "Choose three or more ingredients"}</p>
            <div className="mt-3 flex justify-center gap-3">
              <button onClick={reveal} disabled={sel.size < 3} className="rounded-full bg-saffron px-6 py-3 font-semibold text-charcoal disabled:opacity-40">Plate it</button>
              <button onClick={() => setSel(new Set())} className="rounded-full border border-gold/60 px-6 py-3 text-gold">Clear plate</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
