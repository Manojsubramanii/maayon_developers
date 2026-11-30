import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";

export function ScrollMotion() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth < 1024)
      return;
    let raf = 0;
    const els = () => document.querySelectorAll<HTMLElement>("[data-parallax],[data-drift]");
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;
      els().forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        const par = el.dataset["parallax"];
        const drift = el.dataset["drift"];
        if (par) el.style.transform = `translate3d(0, ${(p * Number(par) * 100).toFixed(2)}px, 0)`;
        if (drift) el.style.transform = `translate3d(${(p * Number(drift)).toFixed(2)}px, 0, 0)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [path]);
  return null;
}

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"" | "view" | "link">("");
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (min-width: 1024px)").matches) return;
    let x = -100,
      y = -100,
      cx = x,
      cy = y,
      raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      if (ref.current) ref.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
      const t = e.target as HTMLElement;
      if (t.closest("[data-cursor='view']")) setMode("view");
      else if (t.closest("a,button")) setMode("link");
      else setMode("");
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} className="cursor" data-mode={mode || undefined} aria-hidden>
      <span>{mode === "view" ? "VIEW →" : mode === "link" ? "→" : ""}</span>
    </div>
  );
}

export function useMagnetic<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (min-width: 1024px)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate3d(${(e.clientX - r.left - r.width / 2) * 0.16}px, ${(e.clientY - r.top - r.height / 2) * 0.22}px, 0)`;
    };
    const leave = () => {
      el.style.transform = "";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);
  return ref;
}
