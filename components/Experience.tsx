"use client";
import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DishProvider, reducedMotion } from "./DishContext";
import Loader from "./Loader";
import Hero from "./Hero";
import Prep from "./Prep";
import Craft from "./Craft";
import Menu from "./Menu";
import Builder from "./Builder";
import Waterfall from "./Waterfall";
import Collection from "./Collection";
import Finale from "./Finale";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reducedMotion()) return;
    const lenis = new Lenis({ lerp: .1 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  useEffect(() => { document.body.style.overflow = ready ? "" : "hidden"; if (ready) ScrollTrigger.refresh(); }, [ready]);

  return (
    <DishProvider>
      {!ready && <Loader onDone={() => setReady(true)} />}
      <main>
        <Hero ready={ready} />
        <Waterfall />
        <Prep />
        <Craft />
        <Menu />
        <Builder />
        <Collection />
        <Finale />
      </main>
    </DishProvider>
  );
}
