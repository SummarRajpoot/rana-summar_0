"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MessageSquare, Sparkles, ArrowUpRight } from "lucide-react";
import { askChips } from "@/data/story";

export function AskMyAISection() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  const handleAskQuestion = (question: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-chat", { detail: { question } }));
    }
  };

  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-8 relative overflow-hidden">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <span className="eyebrow-label inline-flex items-center px-3.5 py-1 rounded-full bg-[#0B182B]/75 border border-[#9AC2F0]/20 mb-4">
            ASK MY AI
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F8FAFC] mb-4">
            Ask about my story
          </h2>
          <p className="text-[#CBD8E8] font-body text-base sm:text-lg leading-relaxed">
            Have a specific question about my background, projects, or degree transition? Click any prompt to chat with my AI assistant.
          </p>
        </div>

        {/* Question Chips */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-3.5">
          {askChips.map((chip, idx) => (
            <motion.button
              key={chip}
              type="button"
              onClick={() => handleAskQuestion(chip)}
              initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.35, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="group relative inline-flex items-center gap-2.5 px-4.5 py-3 sm:px-5 sm:py-3.5 rounded-full bg-[rgba(11,24,43,0.72)] backdrop-blur-md border border-[rgba(154,194,240,0.16)] hover:border-[rgba(175,212,250,0.34)] hover:bg-[#173E73]/30 text-[#CBD8E8] hover:text-[#F8FAFC] font-body text-xs sm:text-sm font-medium shadow-[0_8px_24px_rgba(4,11,20,0.45)] hover:shadow-[0_12px_30px_rgba(165,200,240,0.14)] hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer text-left"
            >
              <div className="w-6 h-6 rounded-full bg-[#173E73]/40 border border-[#A5C8F0]/25 flex items-center justify-center text-[#A5C8F0] shrink-0 group-hover:scale-110 transition-transform">
                <Sparkles className="w-3 h-3" />
              </div>

              <span>{chip}</span>

              <ArrowUpRight className="w-3.5 h-3.5 text-[#7FA6D4] group-hover:text-[#CBE2FC] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </motion.button>
          ))}
        </div>

        {/* Hint footer */}
        <div className="mt-8 text-center flex items-center justify-center gap-2 text-xs font-body text-[#8A9FB8]">
          <MessageSquare className="w-3.5 h-3.5 text-[#7FA6D4]" />
          <span>Powered by Summar AI — grounded directly in my real resume and project knowledge.</span>
        </div>
      </div>
    </section>
  );
}
