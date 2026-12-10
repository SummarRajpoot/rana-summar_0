"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useIntro } from "@/components/IntroGate";

export function ScrollProgress() {
  const { phase } = useIntro();
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 32,
    restDelta: 0.0005,
  });

  if (phase === "intro") return null;

  return (
    <motion.div
      style={{
        scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress,
        transformOrigin: "0% 50%",
      }}
      className="will-change-transform fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#7FA6D4] via-[#A5C8F0] to-[#D6E8FF] shadow-[0_0_12px_rgba(165,200,240,0.45)] z-[9990] pointer-events-none"
    />
  );
}
