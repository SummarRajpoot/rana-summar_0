"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { BrandIcon } from "@/components/icons/BrandIcon";
import { ChapterProof } from "@/data/story";
import { TheJourneySection } from "@/components/story/TheJourneySection";
import { TheTrackSection } from "@/components/story/TheTrackSection";
import { InNumbersSection } from "@/components/story/InNumbersSection";
import { ThePathSection } from "@/components/story/ThePathSection";
import { ChaptersSection } from "@/components/story/ChaptersSection";
import { ProofLightbox } from "@/components/story/ProofLightbox";
import { AskMyAISection } from "@/components/story/AskMyAISection";

export function StoryPageContent() {
  const [selectedProof, setSelectedProof] = useState<ChapterProof | null>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.77, 0, 0.18, 1] }}
      className="relative min-h-screen bg-[#040B14] text-[#F8FAFC] overflow-x-clip selection:bg-[#A5C8F0]/25 selection:text-[#CBE2FC]"
    >
      {/* Background Dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-90 z-0 bg-luxury-dots"
      />

      {/* GPU-Friendly Pre-Blended Obsidian-Cobalt Atmospheric Wash & Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 60% at 50% 0%, rgba(41, 91, 153, 0.24) 0%, rgba(23, 62, 115, 0.18) 42%, rgba(4, 11, 20, 0) 80%)",
        }}
      />

      {!prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <motion.div
            animate={{
              y: [0, -35, 0],
              x: [0, 25, 0],
              scale: [1, 1.12, 1],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            style={{
              background:
                "radial-gradient(circle, rgba(165, 200, 240, 0.11) 0%, rgba(23, 62, 115, 0.06) 46%, transparent 72%)",
            }}
            className="will-change-transform absolute -top-24 left-1/4 w-[520px] h-[520px] rounded-full"
          />
          <motion.div
            animate={{
              y: [0, 40, 0],
              x: [0, -30, 0],
              scale: [1, 1.15, 1],
            }}
            transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
            style={{
              background:
                "radial-gradient(circle, rgba(41, 91, 153, 0.15) 0%, rgba(10, 31, 61, 0.08) 48%, transparent 72%)",
            }}
            className="will-change-transform absolute top-1/3 -right-20 w-[480px] h-[480px] rounded-full"
          />
          <motion.div
            animate={{
              y: [0, -30, 0],
              x: [0, 20, 0],
              scale: [1, 1.08, 1],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            style={{
              background:
                "radial-gradient(circle, rgba(139, 188, 235, 0.10) 0%, rgba(10, 31, 61, 0.06) 46%, transparent 72%)",
            }}
            className="will-change-transform absolute bottom-1/4 -left-20 w-[550px] h-[550px] rounded-full"
          />
        </div>
      )}

      {/* Main Content Layer */}
      <main className="relative z-10">
        {/* ================================================================== */}
        {/* 1. TOP HERO SECTION */}
        {/* ================================================================== */}
        <section className="pt-12 sm:pt-16 pb-20 sm:pb-24 px-6 border-b border-[rgba(165,200,240,0.12)]">
          <div className="max-w-[1160px] mx-auto">
            {/* Back Link */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-10 sm:mb-14"
            >
              <Link
                href="/"
                className="group inline-flex items-center gap-2 rounded-full bg-white/[0.06] hover:bg-white/[0.11] border border-[#A5C8F0]/25 px-4 py-2 text-sm font-body font-medium text-[#F8FAFC] shadow-[inset_0_1px_0_rgba(214,233,255,0.09)] transition-all"
              >
                <ArrowLeft className="w-4 h-4 text-[#A5C8F0] transition-transform group-hover:-translate-x-1" />
                <span>Back to home</span>
              </Link>
            </motion.div>

            {/* Header Content */}
            <div className="text-center max-w-3xl mx-auto">
              <div className="eyebrow-label mb-5 justify-center">
                <BookOpen className="w-3.5 h-3.5 text-[#7FA6D4]" />
                <span>MY STORY</span>
              </div>

              {/* Big Heading */}
              <motion.h1
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-4xl sm:text-6xl md:text-7xl font-bold font-heading text-[#F8FAFC] tracking-tight leading-[1.1] mb-6"
              >
                From village fields to{" "}
                <span className="font-heading italic accent-shimmer drop-shadow-[0_2px_20px_rgba(165,200,240,0.28)]">
                  AI engineering.
                </span>
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="text-[#CBD8E8] font-body text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl mx-auto"
              >
                The long version: a soldier&apos;s son who grew up between classrooms and farm fields,
                switched from textile to IT, and found his way to UAF through a 600m race.
              </motion.p>
            </div>
          </div>
        </section>

        {/* 2. THE JOURNEY: Five places that made me */}
        <TheJourneySection />

        {/* 3. THE TRACK: The run that changed my life */}
        <TheTrackSection />

        {/* 4. IN NUMBERS: My story, counted */}
        <InNumbersSection />

        {/* 5. THE PATH: Not a straight line */}
        <ThePathSection />

        {/* 6. THE CHAPTERS: The full story */}
        <ChaptersSection onViewProof={(proof) => setSelectedProof(proof)} />

        {/* 8. ASK MY AI: Ask about my story */}
        <AskMyAISection />

        {/* 9. CLOSING CTA BANNER */}
        <section className="py-24 px-6 border-t border-[rgba(165,200,240,0.12)]">
          <div className="max-w-4xl mx-auto">
            <div className="relative rounded-[24px] surface-card p-8 sm:p-12 md:p-14 text-center shadow-[0_20px_60px_rgba(2,8,18,0.7)] overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A5C8F0]/45 to-transparent"
              />
              <div className="relative z-10 max-w-2xl mx-auto">
                <div className="eyebrow-label mb-5 justify-center">Commence Collaboration</div>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-heading text-[#F8FAFC] tracking-tight mb-4">
                  Let&apos;s build something{" "}
                  <span className="font-heading italic accent-shimmer drop-shadow-[0_2px_18px_rgba(165,200,240,0.28)]">
                    together.
                  </span>
                </h2>

                <p className="text-[#CBD8E8] font-body text-base sm:text-lg mb-8 leading-relaxed">
                  The village taught me patience. Software lets me use it.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link
                    href="/#contact"
                    className="w-full sm:w-auto btn-primary-luxury px-9 py-4 rounded-full text-base font-semibold text-[#050E1B] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Start a Project</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href="https://www.fiverr.com/rana_summar"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto rounded-full bg-white/[0.06] hover:bg-white/[0.11] border border-[#A5C8F0]/25 text-[#F8FAFC] hover:border-[#A5C8F0]/45 px-8 py-4 font-body font-semibold text-base transition-all flex items-center justify-center gap-2.5 backdrop-blur-md"
                  >
                    <BrandIcon name="Fiverr" size={20} />
                    <span>Hire me on Fiverr</span>
                    <span aria-hidden="true" className="text-[#A5C8F0]">&rarr;</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. PROOF LIGHTBOX MODAL */}
      <ProofLightbox proof={selectedProof} onClose={() => setSelectedProof(null)} />
    </motion.div>
  );
}
