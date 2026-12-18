"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useIntro } from "@/components/IntroGate";
import { BrandIcon } from "@/components/icons/BrandIcon";

export function HeroPhoto() {
  const { ready } = useIntro();
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const live = ready && !prefersReducedMotion;

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !containerRef.current || !frameRef.current) return;
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const container = containerRef.current;
      const frame = frameRef.current;
      if (!container || !frame) return;

      const rect = container.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      const centerX = rect.width * 0.5;
      const centerY = rect.height * 0.5;

      const rotateX = ((centerY - y) / centerY) * 8;
      const rotateY = ((x - centerX) / centerX) * 8;
      const glareX = Math.max(0, Math.min(100, (x / rect.width) * 100));
      const glareY = Math.max(0, Math.min(100, (y / rect.height) * 100));

      frame.style.transition = "transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)";
      frame.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`;

      if (glareRef.current) {
        glareRef.current.style.opacity = "1";
        glareRef.current.style.background = `radial-gradient(240px circle at ${glareX.toFixed(1)}% ${glareY.toFixed(1)}%, rgba(230, 242, 255, 0.22), rgba(165, 200, 240, 0.08) 40%, transparent 72%)`;
      }
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (frameRef.current) {
      frameRef.current.style.transition = "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)";
      frameRef.current.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0)";
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative shrink-0 select-none py-8 px-2"
      style={{ perspective: "1200px" }}
    >
      {/* 1. Deep Breathing 3D Studio Cobalt-Ice Glow Halo Behind Portrait */}
      <motion.div
        aria-hidden="true"
        animate={
          live
            ? {
              scale: [0.95, 1.06, 0.95],
              opacity: [0.68, 0.96, 0.68],
            }
            : { opacity: 0.78 }
        }
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background:
            "radial-gradient(circle at 50% 44%, rgba(203, 226, 252, 0.28) 0%, rgba(165, 200, 240, 0.2) 28%, rgba(41, 91, 153, 0.16) 50%, rgba(23, 62, 115, 0.06) 68%, transparent 82%)",
        }}
        className="will-change-transform pointer-events-none absolute -inset-16 sm:-inset-20 rounded-full -z-20"
      />

      {/* 2. 3D Orbital Gyroscope Rings & Orbiting Luminous Photons */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Outer Orbit Ring 1 (Tilted 3D plane) */}
        <div
          className="absolute w-[340px] h-[340px] sm:w-[410px] sm:h-[410px] lg:w-[460px] lg:h-[460px]"
          style={{ transform: "rotateX(68deg) rotateY(-18deg)" }}
        >
          <motion.div
            animate={live ? { rotate: 360 } : undefined}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="will-change-transform relative w-full h-full rounded-full border border-[#A5C8F0]/22 shadow-[0_0_24px_rgba(165,200,240,0.12)]"
          >
            {/* Glowing Orbiting Photon 1 */}
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#E6F2FF] shadow-[0_0_12px_2px_rgba(165,200,240,0.95)]" />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#A5C8F0]/80 shadow-[0_0_8px_rgba(165,200,240,0.75)]" />
          </motion.div>
        </div>

        {/* Inner Orbit Ring 2 (Counter-tilted 3D plane) */}
        <div
          className="hidden sm:block absolute w-[360px] h-[360px] lg:w-[420px] lg:h-[420px]"
          style={{ transform: "rotateX(-62deg) rotateY(24deg)" }}
        >
          <motion.div
            animate={live ? { rotate: -360 } : undefined}
            transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
            className="will-change-transform relative w-full h-full rounded-full border border-dashed border-[#CBE2FC]/16"
          >
            {/* Glowing Orbiting Photon 2 */}
            <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#CBE2FC] shadow-[0_0_10px_2px_rgba(203,226,252,0.85)]" />
          </motion.div>
        </div>
      </div>

      {/* 3. Illuminated Horizon Pedestal Reflection Beneath Frame */}
      <motion.div
        aria-hidden="true"
        animate={
          live
            ? {
              scaleX: [0.94, 1.05, 0.94],
              opacity: [0.55, 0.85, 0.55],
            }
            : { opacity: 0.65 }
        }
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background:
            "radial-gradient(ellipse 68% 50% at 50% 50%, rgba(165, 200, 240, 0.34) 0%, rgba(41, 91, 153, 0.14) 55%, transparent 80%)",
        }}
        className="will-change-transform pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 w-[88%] h-10 -z-10"
      />

      {/* 4. 3D Parallax Editorial Obsidian-Glass Portrait Stage */}
      <motion.div
        animate={
          live
            ? {
              y: [0, -7, 0],
            }
            : undefined
        }
        transition={{
          duration: 7.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="will-change-transform relative"
      >
        <div
          ref={frameRef}
          style={{
            transformStyle: "preserve-3d",
            transform: prefersReducedMotion
              ? undefined
              : "perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0)",
          }}
          className="will-change-transform relative w-[288px] sm:w-[330px] md:w-[350px] lg:w-[384px] aspect-[4/5]"
        >
        {/* Outer Animated Conic Luminous Rim Wrapper (GPU transform rotate sweep) */}
        <div className="relative w-full h-full p-[1.5px] rounded-[31px] overflow-hidden bg-[rgba(154,194,240,0.16)] shadow-[0_28px_75px_rgba(2,8,18,0.92),0_0_48px_rgba(165,200,240,0.18)]">
          {/* Spinning Conic Light Trace */}
          <motion.div
            aria-hidden="true"
            animate={live ? { rotate: 360 } : undefined}
            transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, rgba(165, 200, 240, 0.25) 35deg, rgba(230, 242, 255, 0.92) 65deg, rgba(165, 200, 240, 0.35) 95deg, transparent 140deg, transparent 215deg, rgba(139, 188, 235, 0.55) 250deg, transparent 300deg, transparent 360deg)",
            }}
            className="will-change-transform pointer-events-none absolute -inset-[45%] rounded-full"
          />

          {/* Glass Bezel Cushion */}
          <div className="relative w-full h-full p-1.5 rounded-[29.5px] bg-[#06101F]/95 backdrop-blur-md">
            {/* Inner Crisp Clipped Portrait */}
            <div className="relative w-full h-full rounded-[24px] overflow-hidden bg-[#06101F] border border-[rgba(154,194,240,0.24)]">
              <motion.div
                animate={
                  live
                    ? {
                      scale: [1, 1.028, 1],
                    }
                    : undefined
                }
                transition={{
                  duration: 14,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="will-change-transform w-full h-full relative"
              >
                <Image
                  src="/images/mine.png"
                  alt="Rana Summar — Full-Stack AI Developer"
                  fill
                  className="object-cover object-center contrast-[1.04] saturate-[0.92]"
                  priority
                  sizes="(max-width: 640px) 288px, (max-width: 1024px) 350px, 384px"
                />
              </motion.div>

              {/* Subtle Cool Slate Studio Tint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0A1F3D]/25 via-transparent to-[#040B14]/38 mix-blend-multiply"
              />

              {/* Interactive 3D Cursor Specular Reflection Glare */}
              <div
                ref={glareRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 transition-opacity duration-300 mix-blend-screen"
              />

              {/* Periodic Luxury Holographic Glass Sheen Sweep */}
              {live && (
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ["-140%", "220%"] }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    repeatDelay: 5.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="will-change-transform pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#E6F2FF]/16 to-transparent"
                />
              )}

              {/* Soft Top Edge & Bottom Obsidian Anchor Vignette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#040B14]/45 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040B14]/92 via-[#040B14]/38 to-transparent"
              />

              {/* Subtle Precision Corner Reticles */}
              <div aria-hidden="true" className="pointer-events-none absolute top-3 left-3 w-3.5 h-3.5 border-t border-l border-[#A5C8F0]/45 rounded-tl-md" />
              <div aria-hidden="true" className="pointer-events-none absolute top-3 right-3 w-3.5 h-3.5 border-t border-r border-[#A5C8F0]/45 rounded-tr-md" />
              <div aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 w-3.5 h-3.5 border-b border-l border-[#A5C8F0]/45 rounded-bl-md" />
              <div aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r border-[#A5C8F0]/45 rounded-br-md" />

              {/* Hairline Inner Specular Rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-inset ring-white/[0.1]"
              />
            </div>
          </div>
        </div>

        {/* Floating Tech Chip 1: Next.js (3D Elevated Layer) */}
        <div
          style={{ transform: "translateZ(42px)" }}
          className="absolute -top-3.5 left-4 sm:-top-4 sm:left-5 z-30 pointer-events-none"
        >
          <motion.div
            animate={
              live
                ? {
                  y: [0, -6, 0],
                }
                : undefined
            }
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="will-change-transform flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(11,24,43,0.86)] border border-[rgba(165,200,240,0.34)] shadow-[inset_0_1px_0_rgba(230,242,255,0.2),0_12px_30px_rgba(2,8,18,0.78),0_0_20px_rgba(165,200,240,0.18)] backdrop-blur-md"
          >
            <BrandIcon name="Next.js" size={14} onDark />
            <span className="font-body text-xs font-medium text-[#F8FAFC]">Next.js</span>
          </motion.div>
        </div>

        {/* Floating Tech Chip 2: LangGraph (3D Elevated Layer) */}
        <div
          style={{ transform: "translateZ(52px)" }}
          className="absolute bottom-6 -left-3 sm:bottom-8 sm:-left-5 z-30 pointer-events-none"
        >
          <motion.div
            animate={
              live
                ? {
                  y: [0, 7, 0],
                }
                : undefined
            }
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.9,
            }}
            className="will-change-transform flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(11,24,43,0.86)] border border-[rgba(165,200,240,0.34)] shadow-[inset_0_1px_0_rgba(230,242,255,0.2),0_12px_30px_rgba(2,8,18,0.78),0_0_20px_rgba(165,200,240,0.18)] backdrop-blur-md"
          >
            <BrandIcon name="LangGraph" size={14} onDark />
            <span className="font-body text-xs font-medium text-[#CBE2FC]">LangGraph</span>
          </motion.div>
        </div>

        {/* Floating Tech Chip 3: FastAPI (3D Elevated Layer) */}
        <div
          style={{ transform: "translateZ(46px)" }}
          className="absolute top-10 -right-3 sm:top-12 sm:-right-5 z-30 pointer-events-none"
        >
          <motion.div
            animate={
              live
                ? {
                  y: [0, -7, 0],
                }
                : undefined
            }
            transition={{
              duration: 6.2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.4,
            }}
            className="will-change-transform flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(11,24,43,0.86)] border border-[rgba(165,200,240,0.34)] shadow-[inset_0_1px_0_rgba(230,242,255,0.2),0_12px_30px_rgba(2,8,18,0.78),0_0_20px_rgba(165,200,240,0.18)] backdrop-blur-md"
          >
            <BrandIcon name="FastAPI" size={14} />
            <span className="font-body text-xs font-medium text-[#F8FAFC]">FastAPI</span>
          </motion.div>
        </div>
        </div>
      </motion.div>
    </div>
  );
}
