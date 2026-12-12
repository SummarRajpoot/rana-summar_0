"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { BrandIcon } from "@/components/icons/BrandIcon";
import { VelocityOrbit3D } from "@/components/three-d/VelocityOrbit3D";

export function ExperienceSection() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section id="experience" className="py-24 px-6 relative overflow-hidden">
      {/* Subtle Studio Cobalt Ambient Halo Framing Experience */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 72% 56% at 50% 48%, rgba(30, 75, 133, 0.18) 0%, rgba(23, 62, 115, 0.08) 54%, transparent 82%)",
        }}
      />

      {/* Bespoke 3D Holographic Telemetry Gyroscope & Floating Prisms Backdrop */}
      <VelocityOrbit3D />

      <div className="max-w-[1160px] mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="eyebrow-label mb-3">Career History</div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl text-[#F8FAFC] tracking-tight">
            Work Experience
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Experience Card 1: Saylani Agentic AI Training */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="will-change-transform surface-card glass-card-interactive rounded-[20px] p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden group"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#F8FAFC] flex items-center gap-2.5">
                  <BrandIcon name="Agentic AI" size={20} />
                  <span>Student — Agentic AI (Batch-1)</span>
                </h3>
                <span className="inline-flex items-center gap-1.5 text-[#A5C8F0] text-xs font-semibold px-3 py-1 rounded-full bg-[#173E73]/30 border border-[#A5C8F0]/25">
                  <BrandIcon name="Saylani" size={13} />
                  <span>Training</span>
                </span>
              </div>
              <p className="text-[#CBD8E8] font-body text-sm sm:text-base font-medium mb-1">
                Saylani IT Training Programme (Saylani Welfare International Trust)
              </p>
              <p className="text-[#8A9FB8] text-xs font-body mb-4">
                IT Training · Pakistan
              </p>
              <p className="text-[#CBD8E8] text-sm font-body leading-relaxed mb-6">
                Completed 7-month Agentic AI training (Nov 2025 – May 2026) as a student at Saylani IT Training Programme.
              </p>
            </div>

            {/* Photos with clip-path wipe entrance and hover zoom */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <motion.div
                initial={
                  prefersReducedMotion
                    ? undefined
                    : { clipPath: "inset(0 100% 0 0)" }
                }
                whileInView={{ clipPath: "inset(0 0% 0 0)" }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-xl border border-[rgba(154,194,240,0.16)] bg-[#06101F]/90 overflow-hidden flex items-center justify-center p-1 group"
              >
                <div className="relative w-full h-[180px] sm:h-[220px]">
                  <Image
                    src="/images/saylani-class-1.jpg.jpg"
                    alt="Rana Summar at Saylani Agentic AI class — Batch 1"
                    fill
                    sizes="(max-width: 768px) 50vw, 260px"
                    className="object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={
                  prefersReducedMotion
                    ? undefined
                    : { clipPath: "inset(0 100% 0 0)" }
                }
                whileInView={{ clipPath: "inset(0 0% 0 0)" }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.8, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-xl border border-[rgba(154,194,240,0.16)] bg-[#06101F]/90 overflow-hidden flex items-center justify-center p-1 group"
              >
                <div className="relative w-full h-[180px] sm:h-[220px]">
                  <Image
                    src="/images/saylani-class-2.jpg.jpg"
                    alt="Rana Summar attending Saylani IT Training Programme session"
                    fill
                    sizes="(max-width: 768px) 50vw, 260px"
                    className="object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Experience Card 2: Assistant Supervisor — Retail */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.72, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="will-change-transform surface-card glass-card-interactive rounded-[20px] p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden group"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#F8FAFC] flex items-center gap-2.5">
                  <BrandIcon name="Chase Value" size={20} />
                  <span>Assistant Supervisor — Retail</span>
                </h3>
                <span className="inline-flex items-center gap-1.5 text-[#A5C8F0] text-xs font-semibold px-3 py-1 rounded-full bg-[#173E73]/30 border border-[#A5C8F0]/25">
                  <BrandIcon name="Chase Value" size={13} />
                  <span>Prior Experience</span>
                </span>
              </div>
              <p className="text-[#CBD8E8] font-body text-sm sm:text-base font-medium mb-1">
                Chase Value, Faisalabad
              </p>
              <p className="text-[#8A9FB8] text-xs font-body mb-4">
                Retail Management · Pakistan
              </p>
              <p className="text-[#CBD8E8] text-sm font-body leading-relaxed mb-6">
                Customer service leadership, inventory coordination, and sales operations at Chase Value, building operational rigor and problem-solving excellence.
              </p>
            </div>

            {/* Photos with clip-path wipe entrance and hover zoom */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <motion.div
                initial={
                  prefersReducedMotion
                    ? undefined
                    : { clipPath: "inset(0 100% 0 0)" }
                }
                whileInView={{ clipPath: "inset(0 0% 0 0)" }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-xl border border-[rgba(154,194,240,0.16)] bg-[#06101F]/90 overflow-hidden flex items-center justify-center p-1 group"
              >
                <div className="relative w-full h-[180px] sm:h-[220px]">
                  <Image
                    src="/images/experience-1.jpeg"
                    alt="Rana Summar at Chase Value Store"
                    fill
                    sizes="(max-width: 768px) 50vw, 260px"
                    className="object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={
                  prefersReducedMotion
                    ? undefined
                    : { clipPath: "inset(0 100% 0 0)" }
                }
                whileInView={{ clipPath: "inset(0 0% 0 0)" }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.8, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-xl border border-[rgba(154,194,240,0.16)] bg-[#06101F]/90 overflow-hidden flex items-center justify-center p-1 group"
              >
                <div className="relative w-full h-[180px] sm:h-[220px]">
                  <Image
                    src="/images/experience-2.jpeg"
                    alt="Rana Summar receiving recognition at Chase Value"
                    fill
                    sizes="(max-width: 768px) 50vw, 260px"
                    className="object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

