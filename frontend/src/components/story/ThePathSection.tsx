"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowDown, GitFork, Lightbulb, Sparkles } from "lucide-react";
import { pathSteps, pathDetour } from "@/data/story";

export function ThePathSection() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-8 relative overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="eyebrow-label mb-4 justify-center">THE PATH</div>
          <h2 className="text-3xl sm:text-5xl font-bold font-heading text-[#F8FAFC] tracking-tight mb-4">
            Not a straight line
          </h2>
          <p className="text-[#CBD8E8] font-body text-base sm:text-lg">
            Engineering wasn&apos;t a handed-down path. It was an unconventional route built one pivot at a time.
          </p>
        </div>

        {/* Connected Steps with Arrows */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {pathSteps.map((step, idx) => {
            const isLast = idx === pathSteps.length - 1;
            return (
              <motion.div
                key={step.step}
                initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all hover:-translate-y-1 ${
                  step.isCurrent
                    ? "bg-gradient-to-br from-[#0A1F3D]/85 via-[#0B182B]/80 to-[#06101F]/90 backdrop-blur-md border border-[#A5C8F0]/45 shadow-[0_0_32px_rgba(165,200,240,0.18),inset_0_1px_0_rgba(214,233,255,0.12)]"
                    : "surface-card glass-card-interactive shadow-lg"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`text-xs font-heading font-extrabold px-3 py-1 rounded-full border ${
                        step.isCurrent
                          ? "bg-gradient-to-r from-[#A4C8F7] to-[#C9E1FF] text-[#050E1B] border-white/40 shadow-md"
                          : "bg-[#173E73]/30 text-[#A5C8F0] border-[#A5C8F0]/25"
                      }`}
                    >
                      Step 0{step.step}
                    </span>

                    <span className="text-xs font-semibold text-[#8A9FB8] tracking-wider uppercase">
                      {step.category}
                    </span>
                  </div>

                  <h3
                    className={`text-lg sm:text-xl font-bold font-heading mb-2 leading-snug ${
                      step.isCurrent ? "text-[#CBE2FC]" : "text-[#F8FAFC]"
                    }`}
                  >
                    {step.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#CBD8E8] font-body leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Arrow to Next Step (if not last) */}
                {!isLast && (
                  <div className="mt-5 pt-3 border-t border-[rgba(165,200,240,0.12)] flex items-center justify-end text-[#7FA6D4]">
                    <span className="text-[11px] font-heading font-semibold uppercase tracking-wider mr-2">
                      Next
                    </span>
                    <ArrowRight className="hidden lg:block w-4 h-4" />
                    <ArrowDown className="block lg:hidden w-4 h-4" />
                  </div>
                )}

                {isLast && (
                  <div className="mt-5 pt-3 border-t border-[rgba(165,200,240,0.18)] flex items-center justify-between text-[#A5C8F0] font-heading text-xs font-bold uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Current Milestone
                    </span>
                    <span>Today</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Dashed Detour Card */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative rounded-3xl surface-card border-2 border-dashed border-[#A5C8F0]/35 p-7 sm:p-9 md:p-10 shadow-[0_15px_50px_rgba(2,8,18,0.65)] overflow-hidden"
        >
          {/* Subtle Ambient Glow */}
          <div
            aria-hidden="true"
            className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#295B99]/18 via-[#A5C8F0]/12 to-[#173E73]/18 blur-xl opacity-55 pointer-events-none"
          />

          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#173E73]/40 border border-[#A5C8F0]/30 flex items-center justify-center text-[#A5C8F0] shrink-0">
                  <GitFork className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-heading font-extrabold uppercase tracking-widest text-[#7FA6D4] block">
                    The detour:
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold font-heading text-[#F8FAFC]">
                    {pathDetour.title}
                  </h3>
                </div>
              </div>

              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-heading font-bold text-[#CBE2FC] bg-[#173E73]/35 border border-[#A5C8F0]/30 self-start sm:self-auto">
                {pathDetour.badge}
              </span>
            </div>

            <p className="text-[#CBD8E8] font-body text-sm sm:text-base leading-relaxed mb-6">
              {pathDetour.description}
            </p>

            <div className="p-4 sm:p-5 rounded-2xl bg-[#071221]/80 border border-[rgba(154,194,240,0.16)] flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-xl bg-[#173E73]/45 flex items-center justify-center text-[#CBE2FC] shrink-0 mt-0.5">
                <Lightbulb className="w-4 h-4 text-[#CBE2FC]" />
              </div>
              <p className="text-xs sm:text-sm text-[#CBD8E8] font-body font-medium leading-relaxed italic">
                &ldquo;{pathDetour.lesson}&rdquo;
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
