"use client";

import { motion, useReducedMotion } from "framer-motion";
import { TiltCard } from "@/components/motion/TiltCard";
import { AuroraPrism3D } from "@/components/three-d/AuroraPrism3D";

export function AboutSection() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  const p1 =
    "I am a final-year BS Software Engineering student at the University of Agriculture, Faisalabad, currently based in Hafizabad, Pakistan. As a freelance Full-Stack AI Developer, I specialize in building intelligent AI agents and robust full-stack applications.";

  const p2 =
    "Before diving deep into software engineering, I worked in retail management as an Assistant Supervisor at Chase Value, Faisalabad. I carried that discipline, work ethic, and problem-solving mindset into a self-taught transition into AI development, enabling me to build solutions that actually solve real-world problems.";

  return (
    <section
      id="about"
      className="py-24 sm:py-32 px-6 relative overflow-hidden"
    >
      {/* Bespoke 3D Wireframe Icosahedron & Orbital Prism Backdrop */}
      <AuroraPrism3D />

      <div className="max-w-[1160px] mx-auto relative z-10">
        <TiltCard
          maxTilt={3.5}
          glareOpacity={0.14}
          className="surface-card rounded-[28px] p-8 sm:p-12 md:p-16 max-w-4xl mx-auto text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A5C8F0]/45 to-transparent"
          />
          <div className="eyebrow-label mb-3">About Me</div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl text-[#F8FAFC] mb-10 tracking-tight">
            From Retail to <span className="font-heading italic accent-shimmer">AI Development</span>
          </h2>

          <div className="space-y-8 font-body text-lg sm:text-xl md:text-2xl leading-relaxed text-left [text-wrap:pretty] text-[#CBD8E8]">
            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              {p1}
            </motion.p>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              {p2}
            </motion.p>
          </div>
        </TiltCard>
      </div>
    </section>
  );
}
