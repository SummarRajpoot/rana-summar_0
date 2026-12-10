"use client";

import { useEffect, useState, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { stats, StoryStat } from "@/data/story";

interface StatCardProps {
  stat: StoryStat;
  index: number;
  prefersReducedMotion: boolean;
}

function StatCard({ stat, index, prefersReducedMotion }: StatCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, amount: 0.35 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isInView || prefersReducedMotion) return;

    let startTime: number | null = null;
    let animationFrameId: number;
    const duration = 1.4; // seconds

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
      // easeOutExpo curve
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplayValue(Math.round(easeProgress * stat.value));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isInView, stat.value, prefersReducedMotion]);

  const shownValue = prefersReducedMotion && isInView ? stat.value : displayValue;

  return (
    <motion.div
      ref={cardRef}
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group relative rounded-3xl surface-card glass-card-interactive p-7 sm:p-8 shadow-xl overflow-hidden flex flex-col justify-between"
    >
      {/* Subtle Glacial Ice Backlight on Hover */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
      />

      <div className="relative z-10">
        <div className="flex items-baseline gap-1 mb-3">
          {stat.prefix && (
            <span className="text-2xl sm:text-3xl font-extrabold font-heading text-[#7FA6D4]">
              {stat.prefix}
            </span>
          )}
          <span className="text-4xl sm:text-5xl lg:text-6xl font-black font-heading tracking-tight bg-gradient-to-r from-[#A5C8F0] via-[#CBE2FC] to-[#8BBCEB] bg-clip-text text-transparent tabular-nums">
            {shownValue}
          </span>
          {stat.suffix && (
            <span className="text-xl sm:text-2xl font-bold font-heading text-[#A5C8F0]/85 ml-1">
              {stat.suffix}
            </span>
          )}
        </div>

        <h3 className="text-base sm:text-lg font-bold font-heading text-[#F8FAFC] mb-2 leading-snug group-hover:text-[#CBE2FC] transition-colors">
          {stat.label}
        </h3>

        <p className="text-xs sm:text-sm text-[#CBD8E8] font-body leading-relaxed">
          {stat.sub}
        </p>
      </div>
    </motion.div>
  );
}

export function InNumbersSection() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-8 relative overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="eyebrow-label mb-4 justify-center">IN NUMBERS</div>
          <h2 className="text-3xl sm:text-5xl font-bold font-heading text-[#F8FAFC] tracking-tight mb-4">
            My story, counted
          </h2>
          <p className="text-[#CBD8E8] font-body text-base sm:text-lg">
            Hard milestones distilled into numbers that define the turning points.
          </p>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
          {stats.map((stat, idx) => (
            <StatCard
              key={stat.id}
              stat={stat}
              index={idx}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
