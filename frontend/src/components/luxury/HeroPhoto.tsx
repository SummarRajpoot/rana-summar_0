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
            "radial-gradient(circle at 52% 42%, rgba(165, 200, 240, 0.22) 0%, rgba(41, 91, 153, 0.14) 44%, rgba(23, 62, 115, 0.05) 64%, transparent 78%)",
        }}
        className="pointer-events-none absolute -inset-12 rounded-full -z-10"
      />

      {/* Softly Blended Portrait Container (No Heavy Solid Box) */}
      <motion.div
        style={{
          transform: prefersReducedMotion
            ? undefined
            : `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: "transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="will-change-transform relative w-72 h-80 sm:w-80 sm:h-96 md:w-[340px] md:h-[400px] lg:w-[380px] lg:h-[430px]"
      >
        {/* Radial & Bottom Gradient Edge Mask melting into Midnight Navy */}
        <div
          className="relative w-full h-full overflow-hidden"
          style={{
            maskImage:
              "radial-gradient(ellipse 68% 72% at 50% 46%, black 38%, rgba(0, 0, 0, 0.65) 56%, rgba(0, 0, 0, 0.2) 76%, transparent 91%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 68% 72% at 50% 46%, black 38%, rgba(0, 0, 0, 0.65) 56%, rgba(0, 0, 0, 0.2) 76%, transparent 91%)",
          }}
        >
          <motion.div
            animate={
              live
                ? {
                  scale: [1.01, 1.045, 1.01],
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
              src="/images/WhatsApp Image 2026-05-17 at 12.38.50 AM.jpg"
              alt="Rana Summar — Full-Stack AI Developer"
              fill
              className="object-cover"
              style={{ objectPosition: "center 24%" }}
              priority
              sizes="(max-width: 768px) 320px, 380px"
            />
          </motion.div>

          {/* Subtle Bottom Obsidian Blend Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040B14] via-[#040B14]/60 to-transparent"
          />
        </div>

        {/* Floating Tech Chip 1: Next.js */}
        <motion.div
          animate={
            live
              ? {
                y: [0, -7, 0],
              }
              : undefined
          }
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="will-change-transform absolute top-5 -left-3 sm:top-6 sm:-left-6 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(11,24,43,0.72)] border border-[rgba(154,194,240,0.18)] shadow-[inset_0_1px_0_rgba(214,233,255,0.09),0_10px_28px_rgba(2,8,18,0.68)] backdrop-blur-md"
        >
          <BrandIcon name="Next.js" size={14} onDark />
          <span className="font-body text-xs font-medium text-[#F8FAFC]">Next.js</span>
        </motion.div>

        {/* Floating Tech Chip 2: LangGraph */}
        <motion.div
          animate={
            live
              ? {
                y: [0, 8, 0],
              }
              : undefined
          }
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
          className="will-change-transform absolute bottom-10 -left-2 sm:bottom-12 sm:-left-5 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(11,24,43,0.72)] border border-[rgba(154,194,240,0.18)] shadow-[inset_0_1px_0_rgba(214,233,255,0.09),0_10px_28px_rgba(2,8,18,0.68)] backdrop-blur-md"
        >
          <BrandIcon name="LangGraph" size={14} onDark />
          <span className="font-body text-xs font-medium text-[#CBE2FC]">LangGraph</span>
        </motion.div>

        {/* Floating Tech Chip 3: FastAPI */}
        <motion.div
          animate={
            live
              ? {
                y: [0, -8, 0],
              }
              : undefined
          }
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5,
          }}
          className="will-change-transform absolute top-14 -right-2 sm:top-16 sm:-right-5 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(11,24,43,0.72)] border border-[rgba(154,194,240,0.18)] shadow-[inset_0_1px_0_rgba(214,233,255,0.09),0_10px_28px_rgba(2,8,18,0.68)] backdrop-blur-md"
        >
          <BrandIcon name="FastAPI" size={14} />
          <span className="font-body text-xs font-medium text-[#F8FAFC]">FastAPI</span>
        </motion.div>
      </motion.div>
    </div>
  );
}
