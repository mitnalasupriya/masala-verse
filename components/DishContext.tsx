"use client";
import { createContext, useContext, useMemo, useState } from "react";
import { DISHES, Dish } from "@/lib/dishes";

type Ctx = { index: number; dish: Dish; setIndex: (i: number) => void };
const C = createContext<Ctx | null>(null);

/** Single source of truth for the selected dish. */
export function DishProvider({ children }: { children: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const v = useMemo(() => ({ index, dish: DISHES[index], setIndex }), [index]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
export const useDish = () => { const c = useContext(C); if (!c) throw new Error("DishProvider missing"); return c; };

export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
