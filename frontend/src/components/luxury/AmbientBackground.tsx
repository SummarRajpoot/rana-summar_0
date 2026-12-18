"use client";

import { motion, useReducedMotion } from "framer-motion";

const STARLIGHT_POINTS = [
  { top: "14%", left: "16%", delay: 0, dur: 7 },
  { top: "26%", left: "84%", delay: 1.5, dur: 9 },
  { top: "45%", left: "12%", delay: 3, dur: 8 },
  { top: "62%", left: "78%", delay: 2, dur: 10 },
  { top: "76%", left: "22%", delay: 4, dur: 8.5 },
  { top: "86%", left: "70%", delay: 1, dur: 7.5 },
];

export function AmbientBackground() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden select-none"
      style={{ zIndex: -1, isolation: "isolate", contain: "strict", transform: "translateZ(0)" }}
    >
      {/* Subtle Blueprint Dot Grid */}
      <div
        className="absolute inset-0 opacity-85"
        style={{
          backgroundImage:
            "radial-gradient(rgba(165, 200, 240, 0.06) 1.5px, transparent 1.5px)",
          backgroundSize: "34px 34px",
        }}
      />

      {/* Atmospheric Obsidian-Cobalt Studio Wash (#0A1F3D -> #173E73 -> #295B99 soft) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 60% at 50% 0%, rgba(41, 91, 153, 0.28) 0%, rgba(23, 62, 115, 0.24) 38%, rgba(10, 31, 61, 0.16) 62%, rgba(4, 11, 20, 0) 84%)",
        }}
      />

      {/* Luminous Icy-Blue Horizon Floor Mist Behind Hero Stage */}
      <div
        className="absolute top-[52vh] left-1/2 -translate-x-1/2 w-[92vw] max-w-[1280px] h-[340px]"
        style={{
          background:
            "radial-gradient(ellipse 68% 48% at 50% 50%, rgba(148, 194, 242, 0.2) 0%, rgba(41, 91, 153, 0.11) 48%, rgba(4, 11, 20, 0) 76%)",
        }}
      />

      {/* Static Pre-Blended Studio Cobalt & Glacial Ice Atmospheric Orbs (zero per-frame composite lag) */}
      <div
        style={{
          background:
            "radial-gradient(circle, rgba(165, 200, 240, 0.1) 0%, rgba(23, 62, 115, 0.06) 45%, transparent 72%)",
        }}
        className="absolute top-[12%] left-[6%] w-[460px] h-[460px] rounded-full"
      />
      <div
        style={{
          background:
            "radial-gradient(circle, rgba(41, 91, 153, 0.15) 0%, rgba(10, 31, 61, 0.1) 48%, transparent 72%)",
        }}
        className="absolute top-[44%] right-[8%] w-[560px] h-[560px] rounded-full"
      />
      <div
        style={{
          background:
            "radial-gradient(circle, rgba(139, 188, 235, 0.09) 0%, rgba(10, 31, 61, 0.07) 46%, transparent 72%)",
        }}
        className="absolute bottom-[14%] left-[18%] w-[500px] h-[500px] rounded-full"
      />

      {/* Lightweight Starlight Accent Sparks */}
      {!prefersReducedMotion && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {STARLIGHT_POINTS.map((star, sIdx) => (
            <motion.div
              key={sIdx}
              animate={{
                opacity: [0.18, 0.62, 0.18],
                scale: [0.85, 1.15, 0.85],
              }}
              transition={{
                duration: star.dur,
                repeat: Infinity,
                delay: star.delay,
                ease: "easeInOut",
              }}
              style={{
                top: star.top,
                left: star.left,
              }}
              className="will-change-transform absolute w-1.5 h-1.5 rounded-full bg-[#CBE2FC] shadow-[0_0_8px_rgba(165,200,240,0.7)]"
            />
          ))}
        </div>
      )}
    </div>
  );
}
