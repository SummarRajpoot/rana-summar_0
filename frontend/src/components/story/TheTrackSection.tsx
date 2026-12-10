"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "framer-motion";
import { Flag, Flame, Zap, Trophy, type LucideIcon } from "lucide-react";
import { trackMilestones } from "@/data/story";

const iconMap: Record<string, LucideIcon> = {
  Flag,
  Flame,
  Zap,
  Trophy,
};

export function TheTrackSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 45%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  // Runner moves along track: 2% to 92% of track length
  const runnerLeft = useTransform(smoothProgress, [0, 1], ["4%", "92%"]);

  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-8 relative overflow-hidden" ref={containerRef}>
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-18">
          <div className="eyebrow-label mb-4 justify-center">THE TRACK</div>
          <h2 className="text-3xl sm:text-5xl font-bold font-heading text-[#F8FAFC] tracking-tight mb-4">
            The run that changed my life
          </h2>
          <p className="text-[#CBD8E8] font-body text-base sm:text-lg">
            600 meters in full afternoon heat. No spikes, no prior athletic training — just endurance and a second chance.
          </p>
        </div>

        {/* 4-Lane Running Track Visual (Obsidian-Cobalt Glass) */}
        <div className="relative mb-14 rounded-3xl bg-gradient-to-r from-[#06101F]/95 via-[#0B182B]/90 to-[#071221]/95 border border-[rgba(154,194,240,0.24)] p-5 sm:p-7 shadow-[0_20px_60px_rgba(2,8,18,0.68),inset_0_1px_0_rgba(214,233,255,0.09)] backdrop-blur-md overflow-hidden">
          {/* Subtle track grid glow */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(165,200,240,0.14) 0px, rgba(165,200,240,0.14) 1px, transparent 1px, transparent 40px)",
            }}
          />

          {/* 4 Lanes */}
          <div className="space-y-3 relative z-10">
            {[1, 2, 3, 4].map((lane) => (
              <div
                key={lane}
                className="relative h-11 sm:h-14 rounded-xl border-y border-dashed border-[rgba(165,200,240,0.2)] flex items-center justify-between px-4 bg-[#040B14]/60"
              >
                {/* Lane Label */}
                <span className="text-[11px] sm:text-xs font-heading font-bold text-[#8A9FB8]/70 tracking-widest uppercase">
                  LANE 0{lane}
                </span>

                {/* Meter markers along lane */}
                <div className="flex items-center gap-12 sm:gap-24 text-[10px] sm:text-xs font-heading font-semibold text-[#8A9FB8]/45 select-none">
                  <span>100m</span>
                  <span>200m</span>
                  <span>300m</span>
                  <span>400m</span>
                  <span>500m</span>
                </div>

                {/* Finish Line Checkered Strip */}
                <div
                  aria-hidden="true"
                  className="w-4 h-full rounded-sm opacity-75"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, #CBE2FC 0, #CBE2FC 6px, #040B14 6px, #040B14 12px)",
                  }}
                />
              </div>
            ))}
          </div>

          {/* Moving Glacial-Ice Runner (runs in Lane 2) */}
          <motion.div
            style={{
              left: prefersReducedMotion ? "90%" : runnerLeft,
            }}
            className="absolute top-16 sm:top-20 z-20 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          >
            {/* Glowing Glacial Ice Runner Badge */}
            <div className="relative flex items-center justify-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-r from-[#A4C8F7] to-[#C9E1FF] text-[#050E1B] flex items-center justify-center shadow-[0_0_24px_rgba(165,200,240,0.65)] border-2 border-white">
                <span className="text-base sm:text-lg">🏃‍♂️</span>
              </div>
              <div className="absolute -inset-1 rounded-full border border-[#A5C8F0] animate-ping opacity-55" />
            </div>

            {/* Runner Pill Badge */}
            <span className="mt-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-heading font-extrabold bg-[#06101F]/95 text-[#CBE2FC] border border-[#A5C8F0]/45 shadow-md whitespace-nowrap">
              Rana Summar #1
            </span>
          </motion.div>
        </div>

        {/* 4 Track Milestones Underneath */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trackMilestones.map((milestone, idx) => {
            const Icon = iconMap[milestone.iconName] || Flag;
            return (
              <motion.div
                key={milestone.distance}
                initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                className="rounded-3xl surface-card glass-card-interactive p-6 sm:p-7 shadow-lg flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-heading font-bold text-[#A5C8F0] tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#173E73]/30 border border-[#A5C8F0]/25">
                      {milestone.distance}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#071221]/85 border border-[rgba(154,194,240,0.2)] text-[#A5C8F0] flex items-center justify-center group-hover:bg-gradient-to-r group-hover:from-[#A4C8F7] group-hover:to-[#C9E1FF] group-hover:text-[#050E1B] transition-all">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold font-heading text-[#F8FAFC] mb-2 leading-snug">
                    {milestone.title}
                  </h3>
                  <p className="text-[#CBD8E8] font-body text-xs sm:text-sm leading-relaxed">
                    {milestone.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
