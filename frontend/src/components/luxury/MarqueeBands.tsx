"use client";

import { useReducedMotion } from "framer-motion";
import { BrandIcon } from "@/components/icons/BrandIcon";

const techItems = [
  "Next.js",
  "LangGraph",
  "FastAPI",
  "Python",
  "LangChain",
  "TypeScript",
  "MongoDB",
  "Google Gemini",
  "Tailwind CSS",
  "RAG",
  "Hugging Face",
  "Docker",
  "Claude API",
  "Groq LLaMA",
  "Playwright",
  "REST APIs",
];

function MarqueeRow({
  items,
  direction,
  prefersReducedMotion,
}: {
  items: string[];
  direction: "ltr" | "rtl";
  prefersReducedMotion: boolean;
}) {
  const repeated = [...items, ...items, ...items, ...items];
  const animationClass = prefersReducedMotion
    ? "flex-wrap justify-center"
    : direction === "ltr"
      ? "w-max animate-[marqueeLtr_34s_linear_infinite] hover:[animation-play-state:paused]"
      : "w-max animate-[marqueeRtl_36s_linear_infinite] hover:[animation-play-state:paused]";

  return (
    <div className={`will-change-transform flex items-center gap-3.5 pr-3.5 ${animationClass}`}>
      {repeated.map((item, idx) => (
        <div
          key={`${item}-${idx}`}
          className="shrink-0 inline-flex items-center gap-2.5 bg-[#F4F7FB]/95 hover:bg-white text-[#0B1526] font-medium border border-white/80 shadow-sm hover:-translate-y-0.5 hover:shadow-[0_8px_22px_rgba(165,200,240,0.22)] rounded-full px-4 py-2 transition-all duration-200 cursor-default"
        >
          <BrandIcon name={item} size={18} />
          <span className="font-body text-xs sm:text-[13px] font-semibold text-[#0B1526] tracking-wide whitespace-nowrap">
            {item}
          </span>
        </div>
      ))}
    </div>
  );
}

export function TechMarquee() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const midpoint = Math.ceil(techItems.length / 2);
  const rowOne = techItems.slice(0, midpoint);
  const rowTwo = techItems.slice(midpoint);

  return (
    <div
      className="w-full bg-[#06101F]/90 border-y border-[rgba(165,200,240,0.12)] py-5 overflow-hidden relative select-none"
      style={{
        isolation: "isolate",
        contain: "layout style paint",
        maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
        WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
      }}
    >
      <div className="flex flex-col gap-3.5">
        <MarqueeRow items={rowOne} direction="ltr" prefersReducedMotion={prefersReducedMotion} />
        <MarqueeRow items={rowTwo} direction="rtl" prefersReducedMotion={prefersReducedMotion} />
      </div>
    </div>
  );
}

const largeWords = [
  "AI AGENTS",
  "FULL-STACK",
  "LANGGRAPH",
  "NEXT.JS",
  "FASTAPI",
  "AUTOMATION",
];

export function LargeWordsMarquee() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <div
      className="w-full bg-[#06101F]/90 border-y border-[rgba(165,200,240,0.12)] py-6 sm:py-8 overflow-hidden relative select-none my-12"
      style={{ isolation: "isolate", contain: "layout style paint" }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-28 bg-gradient-to-r from-[#06101F] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-28 bg-gradient-to-l from-[#06101F] to-transparent z-10 pointer-events-none" />

      <div
        className={`flex items-center gap-12 sm:gap-16 whitespace-nowrap ${
          prefersReducedMotion ? "overflow-x-auto no-scrollbar" : "animate-[marqueeReverse_35s_linear_infinite] hover:[animation-play-state:paused]"
        }`}
      >
        {[...largeWords, ...largeWords, ...largeWords].map((word, idx) => (
          <div key={idx} className="flex items-center gap-12 sm:gap-16 shrink-0 group">
            <span
              className="font-heading italic font-bold text-3xl sm:text-5xl md:text-6xl tracking-tight transition-all duration-300 cursor-pointer text-transparent hover:text-[#A5C8F0] hover:drop-shadow-[0_0_24px_rgba(165,200,240,0.35)]"
              style={{
                WebkitTextStroke: "1.5px rgba(165, 200, 240, 0.55)",
              }}
            >
              {word}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#7FA6D4]/45 group-hover:bg-[#A5C8F0] group-hover:scale-125 transition-all" />
          </div>
        ))}
      </div>
    </div>
  );
}

