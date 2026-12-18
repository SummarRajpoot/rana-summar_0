"use client";

import { useEffect } from "react";
import { useIntro } from "@/components/IntroGate";

/**
 * Hardware-composited smooth anchor scrolling without intercepting wheel/touch
 * events on a continuous JS requestAnimationFrame loop.
 */
export function SmoothScroll() {
  const { ready } = useIntro();

  useEffect(() => {
    if (!ready) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute("href");
      if (!hash || hash === "#") return;

      const el = document.getElementById(hash.slice(1));
      if (!el) return;

      e.preventDefault();
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76);
      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    };

    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, [ready]);

  return null;
}
