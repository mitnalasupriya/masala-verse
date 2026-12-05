"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type ParticleHandle = { burst: (x?: number, y?: number, n?: number) => void; setColors: (c: string[]) => void };
type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; kind: number; rot: number; c: string };

/** Canvas field of saffron strands, curry droplets, spice dust and steam. Pauses offscreen. */
const Particles = forwardRef<ParticleHandle, { colors: string[]; density?: number; className?: string; steam?: boolean }>(
  function Particles({ colors, density = 1, className = "", steam = true }, ref) {
    const cv = useRef<HTMLCanvasElement>(null);
    const colorsRef = useRef(colors);
    const pool = useRef<P[]>([]);
    const spawnRef = useRef<(x?: number, y?: number, burst?: boolean) => void>(() => {});

    useImperativeHandle(ref, () => ({
      burst: (x, y, n = 40) => { for (let i = 0; i < n; i++) spawnRef.current(x, y, true); },
      setColors: (c) => { colorsRef.current = c; },
    }));

    useEffect(() => { colorsRef.current = colors; }, [colors]);

    useEffect(() => {
      const canvas = cv.current!; const ctx = canvas.getContext("2d")!;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const mobile = window.innerWidth < 768;
      const max = Math.round((mobile ? 28 : 90) * density);
      let w = 0, h = 0, raf = 0, visible = true, last = performance.now();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const resize = () => { const r = canvas.getBoundingClientRect(); w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      resize(); const ro = new ResizeObserver(resize); ro.observe(canvas);

      const spawn = (x?: number, y?: number, burst = false) => {
        const col = colorsRef.current; const kind = Math.floor(Math.random() * (steam ? 4 : 3));
        const c = col[Math.floor(Math.random() * col.length)];
        pool.current.push(burst
          ? { x: x ?? w / 2, y: y ?? h / 2, vx: (Math.random() - .5) * 420, vy: -Math.random() * 360 - 40, r: 2 + Math.random() * 4, life: 0, max: 1.4 + Math.random(), kind: kind === 3 ? 2 : kind, rot: Math.random() * 6, c }
          : { x: Math.random() * w, y: kind === 3 ? h + 40 : -20, vx: (Math.random() - .5) * 20, vy: kind === 3 ? -(30 + Math.random() * 30) : 40 + Math.random() * 90, r: kind === 3 ? 30 + Math.random() * 40 : 1.5 + Math.random() * 4, life: 0, max: 5 + Math.random() * 5, kind, rot: Math.random() * 6, c });
      };
      spawnRef.current = spawn;

      const draw = (now: number) => {
        raf = requestAnimationFrame(draw);
        if (!visible) { last = now; return; }
        const dt = Math.min((now - last) / 1000, .05); last = now;
        ctx.clearRect(0, 0, w, h);
        if (!reduce && pool.current.length < max && Math.random() < .5) spawn();
        pool.current = pool.current.filter((p) => p.life < p.max && p.y < h + 60 && p.y > -120);
        for (const p of pool.current) {
          p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt;
          const a = Math.min(1, p.life * 2, (p.max - p.life) * 1.2);
          ctx.globalAlpha = Math.max(0, a) * (p.kind === 3 ? .35 : .9);
          if (p.kind === 0) { // saffron strand
            ctx.strokeStyle = "#E6A23C"; ctx.lineWidth = 1.6; ctx.beginPath();
            ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + Math.sin(p.rot * 3) * 8, p.y + 8, p.x + 4, p.y + 18); ctx.stroke();
          } else if (p.kind === 1) { // curry droplet
            ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * .7, p.r * 1.2, 0, 0, 6.3); ctx.fill();
          } else if (p.kind === 2) { // spice dust
            ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.r, p.r * .7);
          } else { // steam
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            g.addColorStop(0, "rgba(255,241,220,.5)"); g.addColorStop(1, "rgba(255,241,220,0)");
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.3); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      };
      raf = requestAnimationFrame(draw);
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }); io.observe(canvas);
      return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
    }, [density, steam]);

    return <canvas ref={cv} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
  });
export default Particles;
