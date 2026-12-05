"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DISHES, cutout } from "@/lib/dishes";

gsap.registerPlugin(ScrollTrigger);
const TITLES = ["The chef seals the biryani", "Butter chicken gravy, poured", "Paneer in the tandoor", "Batter on the hot tawa", "Tikka, skewered and smoked", "Gulab jamun, dipped in syrup"];

/** Six craft scenes built from the supplied dish images: scroll masks, scrubbed zoom, parallax and steam. */
export default function Craft() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".cr-scene").forEach((s) => {
        const trig = { trigger: s, start: "top 85%", end: "bottom 15%", scrub: true } as const;
        gsap.fromTo(s.querySelector(".cr-mask"), { clipPath: "inset(18% 22% 18% 22%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { ...trig, end: "center 40%" } });
        gsap.fromTo(s.querySelector(".cr-img"), { scale: 1.05 }, { scale: 1.3, ease: "none", scrollTrigger: trig });
        gsap.fromTo(s.querySelectorAll(".cr-par"), { yPercent: 25 }, { yPercent: -45, ease: "none", stagger: .1, scrollTrigger: trig });
        gsap.fromTo(s.querySelector(".cr-text"), { opacity: 0, y: 40 }, { opacity: 1, y: 0, scrollTrigger: { trigger: s, start: "top 55%", end: "top 25%", scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="bg-charcoal py-24" aria-label="Culinary craftsmanship">
      <h2 className="font-display mb-12 px-6 text-center text-4xl font-bold sm:text-6xl">Made by hand, one scene at a time</h2>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-8">
        {DISHES.map((d, i) => (
          <article key={d.id} className="cr-scene relative h-[78svh] overflow-hidden rounded-sm">
            <div className="cr-mask absolute inset-0 overflow-hidden" style={{ background: `radial-gradient(circle at 50% 60%, ${d.colors[1]}55, ${d.bg} 70%)` }}>
              <Image src={d.image} alt={`${d.name} preparation scene`} fill sizes="100vw" className="cr-img object-contain p-10 sm:p-20" />
              {[2, 5, 8].map((n, k) => <Image key={n} src={cutout(d, n)} alt="" width={120} height={120} className="cr-par absolute h-16 w-16 object-contain sm:h-24 sm:w-24" style={{ left: `${12 + k * 36}%`, top: `${20 + (k % 2) * 40}%` }} />)}
              {[20, 45, 70].map((l, k) => <span key={l} className="steam" style={{ left: `${l}%`, bottom: "35%", animationDelay: `${k * 1.4}s` }} />)}
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-charcoal/40" />
            </div>
            <div className="cr-text absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10">
              <h3 className="font-display text-3xl font-bold sm:text-5xl" style={{ color: d.accent }}>{TITLES[i]}</h3>
              <p className="mt-1 text-cream/80">{d.sceneCopy}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
