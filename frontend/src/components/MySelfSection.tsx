"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, ArrowRight } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { TiltCard } from "@/components/motion/TiltCard";

export function MySelfSection() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const titleLetters = "My Self".split("");

  return (
    <section
      id="myself"
      className="py-24 sm:py-32 px-6 relative overflow-hidden"
    >
      <div className="max-w-[1160px] mx-auto">
        {/* Midnight Navy Frosted Glass Card with 3D Perspective Depth */}
        <TiltCard
          maxTilt={3}
          glareOpacity={0.14}
          className="surface-card relative rounded-[28px] p-8 sm:p-14 md:p-20 overflow-hidden text-center"
        >
          {/* Top specular rim hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A5C8F0]/45 to-transparent"
          />

          {/* Slow moving Studio Cobalt aurora gradient */}
          {!prefersReducedMotion && (
            <motion.div
              animate={{
                rotate: 360,
                scale: [1, 1.12, 1],
              }}
              transition={{
                duration: 30,
                repeat: Infinity,
                ease: "linear",
              }}
              className="will-change-transform absolute -top-1/2 -left-1/2 w-[200%] h-[200%] pointer-events-none opacity-25"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(165, 200, 240, 0.24) 0%, rgba(23, 62, 115, 0.28) 38%, transparent 70%)",
              }}
            />
          )}

          <div className="relative z-10 max-w-3xl mx-auto">
            {/* Section Eyebrow */}
            <div className="eyebrow-label mb-4 justify-center">Get To Know Me</div>

            {/* Letter by Letter Staggered Heading */}
            <h2 className="text-4xl sm:text-6xl md:text-7xl font-bold font-heading tracking-tight flex items-center justify-center flex-wrap mb-4">
              {titleLetters.map((char, i) => (
                <motion.span
                  key={i}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 24 }
                  }
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{ once: true, amount: "some" }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                        delay: i * 0.05,
                      }
                  }
                  className="will-change-transform inline-block font-heading italic accent-shimmer drop-shadow-[0_4px_22px_rgba(165,200,240,0.3)]"
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </h2>

            {/* Subtitle */}
            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="text-[#CBD8E8] font-body text-base sm:text-lg md:text-xl max-w-xl mx-auto mb-10 leading-relaxed"
            >
              The journey from a village to Software Engineering
            </motion.p>

            {/* Magnetic Read My Story Button (Frosted Glacial Ice-Blue Pill) */}
            <Magnetic strength={0.3}>
              <Link
                href="/story"
                className="group relative inline-flex items-center gap-3 px-9 py-4 sm:px-11 sm:py-4.5 rounded-full bg-gradient-to-r from-[#A4C8F7] to-[#C9E1FF] hover:from-[#B8D6FC] hover:to-[#DCEEFF] text-[#050E1B] border border-white/40 font-body font-semibold text-base sm:text-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_0_28px_rgba(165,200,240,0.28)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_0_34px_rgba(203,226,252,0.38)] hover:-translate-y-0.5 active:scale-95 transition-all overflow-hidden cursor-pointer"
              >
                <BookOpen className="w-5 h-5 text-[#050E1B] shrink-0 group-hover:scale-110 transition-transform" />
                <span className="font-bold tracking-wide">
                  Read My Story
                </span>
                <ArrowRight className="w-5 h-5 text-[#050E1B] shrink-0 group-hover:translate-x-1.5 transition-transform" />

                {/* Shimmer sweep effect */}
                <div
                  aria-hidden="true"
                  className="will-change-transform absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/45 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-700 ease-in-out pointer-events-none"
                />
              </Link>
            </Magnetic>
          </div>
        </TiltCard>
      </div>
    </section>
  );
}
