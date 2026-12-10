"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useIntro } from "@/components/IntroGate";
import { BrandIcon } from "@/components/icons/BrandIcon";

export function HeroPhoto() {
  const { ready } = useIntro();
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const prefersReducedMotion = useReducedMotion() ?? false;
  const live = ready && !prefersReducedMotion;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !containerRef.current) return;
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((centerY - y) / centerY) * 5;
    const rotateY = ((x - centerX) / centerX) * 5;

    setTilt({ rotateX, rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative shrink-0 select-none py-6"
    >
      {/* Subtle Studio Cobalt Rim Glow Behind Portrait (GPU pre-blended gradient) */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(165, 200, 240, 0.22) 0%, rgba(41, 91, 153, 0.14) 45%, rgba(23, 62, 115, 0.05) 66%, transparent 80%)",
        }}
        className="pointer-events-none absolute -inset-12 rounded-full -z-10"
      />

      {/* Editorial Obsidian-Glass Portrait Frame (Exact 4:5 native ratio for mine.png) */}
      <motion.div
        style={{
          transform: prefersReducedMotion
            ? undefined
            : `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: "transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="will-change-transform relative w-[288px] sm:w-[330px] md:w-[350px] lg:w-[384px] aspect-[4/5]"
      >
        {/* Outer Frosted Glacial Glass Ring */}
        <div className="relative w-full h-full p-1.5 rounded-[30px] bg-gradient-to-br from-[#A5C8F0]/30 via-[#173E73]/25 to-[rgba(154,194,240,0.08)] shadow-[0_26px_70px_rgba(2,8,18,0.88),0_0_42px_rgba(165,200,240,0.14),inset_0_1px_0_rgba(214,233,255,0.22)]">
          {/* Inner Crisp Clipped Portrait */}
          <div className="relative w-full h-full rounded-[24px] overflow-hidden bg-[#06101F] border border-[rgba(154,194,240,0.22)]">
            <motion.div
              animate={
                live
                  ? {
                    scale: [1, 1.022, 1],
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
                className="object-cover object-center contrast-[1.03] saturate-[0.92]"
                priority
                sizes="(max-width: 640px) 288px, (max-width: 1024px) 350px, 384px"
              />
            </motion.div>

            {/* Subtle Cool Slate Studio Tint so warm room backdrop harmonizes with Obsidian Navy */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0A1F3D]/25 via-transparent to-[#040B14]/35 mix-blend-multiply"
            />

            {/* Soft Top Edge & Bottom Obsidian Anchor Vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#040B14]/45 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040B14]/90 via-[#040B14]/35 to-transparent"
            />

            {/* Hairline Inner Specular Rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-inset ring-white/[0.08]"
            />
          </div>
        </div>

        {/* Floating Tech Chip 1: Next.js (Top-left along border, clear of face/hair) */}
        <motion.div
          animate={
            live
              ? {
                y: [0, -6, 0],
              }
              : undefined
          }
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="will-change-transform absolute -top-3.5 left-4 sm:-top-4 sm:left-5 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(11,24,43,0.82)] border border-[rgba(154,194,240,0.24)] shadow-[inset_0_1px_0_rgba(214,233,255,0.12),0_10px_28px_rgba(2,8,18,0.72)] backdrop-blur-md"
        >
          <BrandIcon name="Next.js" size={14} onDark />
          <span className="font-body text-xs font-medium text-[#F8FAFC]">Next.js</span>
        </motion.div>

        {/* Floating Tech Chip 2: LangGraph (Bottom-left over dark blazer area) */}
        <motion.div
          animate={
            live
              ? {
                y: [0, 7, 0],
              }
              : undefined
          }
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
          className="will-change-transform absolute bottom-6 -left-3 sm:bottom-8 sm:-left-5 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(11,24,43,0.82)] border border-[rgba(154,194,240,0.24)] shadow-[inset_0_1px_0_rgba(214,233,255,0.12),0_10px_28px_rgba(2,8,18,0.72)] backdrop-blur-md"
        >
          <BrandIcon name="LangGraph" size={14} onDark />
          <span className="font-body text-xs font-medium text-[#CBE2FC]">LangGraph</span>
        </motion.div>

        {/* Floating Tech Chip 3: FastAPI (Upper-right clear of laptop & subject) */}
        <motion.div
          animate={
            live
              ? {
                y: [0, -7, 0],
              }
              : undefined
          }
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5,
          }}
          className="will-change-transform absolute top-10 -right-3 sm:top-12 sm:-right-5 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(11,24,43,0.82)] border border-[rgba(154,194,240,0.24)] shadow-[inset_0_1px_0_rgba(214,233,255,0.12),0_10px_28px_rgba(2,8,18,0.72)] backdrop-blur-md"
        >
          <BrandIcon name="FastAPI" size={14} />
          <span className="font-body text-xs font-medium text-[#F8FAFC]">FastAPI</span>
        </motion.div>
      </motion.div>
    </div>
  );
}
