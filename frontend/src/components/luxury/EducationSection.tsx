"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { BrandIcon } from "@/components/icons/BrandIcon";
import { ChronosHelix3D } from "@/components/three-d/ChronosHelix3D";

const educationItems = [
  {
    degree: "DAE — Textile Dyeing & Printing",
    period: "2019 – 2022",
    institution: "Govt. College of Technology, Samanabad, Faisalabad",
    details: "3-Year Diploma of Associate Engineering (DAE)",
  },
  {
    degree: "BS Software Engineering",
    period: "Sep 2023 – April 2027 (Expected)",
    institution: "University of Agriculture, Faisalabad (UAF)",
    details: "Semester 6 · Section M1 · Final Year · Hafizabad, Pakistan",
  },
  {
    degree: "SMIT (Saylani) — Agentic AI",
    period: "Oct 2024 – Sep 2025",
    institution: "Saylani Mass IT Training Program",
    details: "6-Month Course",
  },
  {
    degree: "SMIT (Saylani) — Artificial Intelligence and Data Science",
    period: "Nov 2025 – April 2026",
    institution: "Saylani Mass IT Training Program",
    details: "6-Month Course",
  },
];

export function EducationSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 80%"],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <section id="education" className="py-24 px-6 relative overflow-hidden">
      {/* Subtle Studio Cobalt Ambient Halo Behind Education */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 68% 54% at 50% 45%, rgba(30, 75, 133, 0.18) 0%, rgba(23, 62, 115, 0.08) 52%, transparent 82%)",
        }}
      />

      {/* Bespoke 3D Ascending Knowledge Helix Backdrop */}
      <ChronosHelix3D />

      <div className="max-w-[1160px] mx-auto relative z-10">
        {/* Eyebrow & Section Heading */}
        <div className="text-center mb-16">
          <div className="eyebrow-label mb-3">Qualifications</div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl text-[#F8FAFC] tracking-tight">
            Education
          </h2>
        </div>

        {/* Vertical Timeline Container */}
        <div ref={containerRef} className="relative max-w-4xl mx-auto">
          {/* Background Track Line */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-[#A5C8F0]/15 hidden sm:block" />

          {/* Scroll-linked Animated Glacial Ice Line */}
          {!prefersReducedMotion && (
            <motion.div
              style={{ scaleY, transformOrigin: "top" }}
              className="will-change-transform absolute left-6 md:left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#7FA6D4] via-[#A5C8F0] to-[#CBE2FC] hidden sm:block shadow-[0_0_12px_rgba(165,200,240,0.4)]"
            />
          )}

          {/* Smooth GPU-Animated Traveling Glacial Light Pulse along Timeline Spine */}
          {!prefersReducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-6 md:left-1/2 top-0 bottom-0 w-4 -translate-x-1/2 overflow-hidden hidden sm:block z-10"
            >
              <motion.div
                animate={{ y: ["-18%", "100%"] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
                className="will-change-transform w-full h-full flex justify-center items-start"
              >
                <span className="w-[3px] h-24 rounded-full bg-gradient-to-b from-transparent via-[#E6F2FF] to-transparent shadow-[0_0_14px_rgba(165,200,240,0.85)] opacity-85" />
              </motion.div>
            </div>
          )}

          <div className="space-y-12 sm:space-y-16">
            {educationItems.map((item, idx) => {
              const isEven = idx % 2 === 0;

              return (
                <div
                  key={item.degree}
                  className={`relative flex flex-col md:flex-row items-center ${isEven ? "md:flex-row-reverse" : ""
                    }`}
                >
                  {/* Timeline Node Dot */}
                  <div className="hidden sm:flex absolute left-6 md:left-1/2 -translate-x-1/2 z-20 items-center justify-center">
                    <motion.div
                      initial={prefersReducedMotion ? { scale: 1 } : { scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 20,
                        delay: 0.08,
                      }}
                      className="will-change-transform w-10 h-10 rounded-full bg-[#06101F] border-2 border-[#A5C8F0]/70 flex items-center justify-center shadow-[0_0_18px_rgba(165,200,240,0.3)]"
                    >
                      <BrandIcon
                        name={
                          item.institution.toLowerCase().includes("saylani")
                            ? "Saylani"
                            : item.degree.toLowerCase().includes("software")
                              ? "Software Engineering"
                              : "Full-Stack"
                        }
                        size={16}
                      />
                    </motion.div>
                  </div>

                  {/* Card Content (Alternates left & right) */}
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : {
                          opacity: 0,
                          x: isEven ? 36 : -36,
                        }
                    }
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.72,
                      ease: [0.22, 1, 0.36, 1],
                      delay: idx * 0.08,
                    }}
                    className={`will-change-transform w-full md:w-[calc(50%-40px)] sm:pl-16 md:pl-0 ${isEven ? "md:pl-8" : "md:pr-8"
                      }`}
                  >
                    <div className="surface-card glass-card-interactive rounded-[20px] p-7 sm:p-8 relative overflow-hidden group">
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      />
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                        <h3 className="font-heading font-bold text-lg sm:text-xl text-[#F8FAFC] group-hover:text-[#CBE2FC] transition-colors flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-[#7FA6D4] shrink-0" aria-hidden="true" />
                          <span>{item.degree}</span>
                        </h3>
                        <span className="text-[#A5C8F0] text-xs sm:text-sm font-semibold shrink-0 bg-[#173E73]/30 px-3 py-1 rounded-full border border-[#A5C8F0]/25">
                          {item.period}
                        </span>
                      </div>
                      <p className="text-[#CBD8E8] font-body text-sm sm:text-base mb-2">
                        {item.institution}
                      </p>
                      <p className="text-[#8A9FB8] text-xs sm:text-sm font-body">
                        {item.details}
                      </p>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

