"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { useIntro } from "@/components/IntroGate";

export function SmoothScroll() {
  const { ready } = useIntro();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.145,
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.08,
      touchMultiplier: 1.6,
    });
    lenisRef.current = lenis;

    // Keep locked until the [ready] effect starts it cleanly after intro
    lenis.stop();

    let animationFrameId = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    };

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (ready) {
      lenisRef.current.start();
    } else {
      lenisRef.current.stop();
    }
  }, [ready]);

  return null;
}
