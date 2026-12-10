"use client";

import CyberGrid3D from "@/components/three-d/CyberGrid3D";

import { useState, useEffect, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  Brain,
  Code2,
  Layers,
  Database,
  Cloud,
  Mic,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { BrandIcon } from "@/components/icons/BrandIcon";

const CATEGORY_ICON_COLORS: Record<string, string> = {
  "AI / ML & Agents": "#C084FC",
  Programming: "#38BDF8",
  "Frameworks & Tools": "#22D3EE",
  Databases: "#34D399",
  "Cloud & DevOps": "#A5C8F0",
  "Voice & Speech AI": "#F472B6",
  "Automation & Data": "#FBBF24",
};

export interface TechCategory {
  category: string;
  icon: LucideIcon;
  skills: string[];
}

export const techStackCategories: TechCategory[] = [
  {
    category: "AI / ML & Agents",
    icon: Brain,
    skills: [
      "LangChain",
      "LangGraph",
      "RAG",
      "Agentic AI",
      "Google Gemini",
      "Claude API",
      "Groq (LLaMA)",
      "OpenAI",
      "Hugging Face",
      "Prompt Engineering",
    ],
  },
  {
    category: "Programming",
    icon: Code2,
    skills: [
      "Python",
      "JavaScript (ES6+)",
      "TypeScript",
      "SQL",
      "C++",
    ],
  },
  {
    category: "Frameworks & Tools",
    icon: Layers,
    skills: [
      "FastAPI",
      "Next.js",
      "React",
      "Node.js",
      "REST APIs",
      "Tailwind CSS",
      "Framer Motion",
    ],
  },
  {
    category: "Databases",
    icon: Database,
    skills: [
      "MongoDB (Atlas)",
      "MySQL",
      "PostgreSQL",
    ],
  },
  {
    category: "Cloud & DevOps",
    icon: Cloud,
    skills: [
      "Docker",
      "Vercel",
      "Render",
      "Hugging Face Spaces",
      "Git / GitHub",
    ],
  },
  {
    category: "Voice & Speech AI",
    icon: Mic,
    skills: [
      "Speech-to-Text",
      "Text-to-Speech",
    ],
  },
  {
    category: "Automation & Data",
    icon: Workflow,
    skills: [
      "Web Scraping",
      "BeautifulSoup",
      "Playwright",
      "Selenium",
      "Pandas",
      "n8n",
    ],
  },
];

export interface CoreSkillItem {
  name: string;
  value: number;
}

export const coreSkillsData: CoreSkillItem[] = [
  { name: "LangChain / Agentic AI", value: 80 },
  { name: "Next.js / React / TypeScript", value: 82 },
  { name: "MongoDB", value: 78 },
  { name: "REST API Design", value: 80 },
  { name: "Problem Solving & Data Structures", value: 80 },
];

interface ProgressBarProps {
  name: string;
  value: number;
  index: number;
  prefersReducedMotion: boolean;
}

function ProgressBar({
  name,
  value,
  index,
  prefersReducedMotion,
}: ProgressBarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.3 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isInView || prefersReducedMotion) return;

    let startTime: number | null = null;
    let animationFrameId: number;
    const duration = 1.4;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplayValue(Math.round(easeProgress * value));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isInView, value, prefersReducedMotion]);

  const shownValue = prefersReducedMotion && isInView ? value : displayValue;

  return (
    <motion.div
      ref={containerRef}
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.65,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="will-change-transform space-y-2.5"
    >
      <div className="flex items-center justify-between text-sm sm:text-base font-medium">
        <span className="font-heading font-semibold text-[#F8FAFC] text-sm sm:text-base flex items-center gap-2.5">
          <BrandIcon name={name} size={16} onDark />
          {name}
        </span>
        <span className="font-body font-bold text-[#A5C8F0] text-sm sm:text-base tabular-nums tracking-wide">
          {shownValue}%
        </span>
      </div>

      {/* Progress Track */}
      <div className="h-3 sm:h-3.5 w-full bg-[#071221]/90 border border-[rgba(154,194,240,0.15)] rounded-full p-0.5 overflow-hidden shadow-inner">
        <motion.div
          initial={{ width: "0%" }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 1.2, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }
          }
          className="h-full rounded-full bg-gradient-to-r from-[#7FA6D4] via-[#A5C8F0] to-[#D6E8FF] shadow-[0_0_12px_rgba(165,200,240,0.35)] relative"
        >
          <div className="absolute right-0 top-0 bottom-0 w-2.5 bg-white/75 rounded-full blur-[1px]" />
        </motion.div>
      </div>
    </motion.div>
  );
}

interface CategoryBlockProps {
  categoryItem: TechCategory;
  index: number;
  prefersReducedMotion: boolean;
  isDimmed: boolean;
  onHover: () => void;
  onLeave: () => void;
}

function CategoryBlock({
  categoryItem,
  index,
  prefersReducedMotion,
  isDimmed,
  onHover,
  onLeave,
}: CategoryBlockProps) {
  const Icon = categoryItem.icon;

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.65,
        delay: (index % 3) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      animate={{
        opacity: isDimmed ? 0.45 : 1,
        scale: !prefersReducedMotion && !isDimmed ? 1 : 0.99,
      }}
      className="will-change-transform group relative rounded-[20px] surface-card glass-card-interactive p-6 sm:p-7 overflow-hidden flex flex-col justify-between"
    >
      {/* Top specular highlight on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      />

      <div className="relative z-10">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#071221]/85 border border-[rgba(154,194,240,0.2)] flex items-center justify-center shrink-0">
            <Icon
              className="w-4 h-4"
              style={{ color: CATEGORY_ICON_COLORS[categoryItem.category] || "#A5C8F0" }}
            />
          </div>
          <h3 className="font-heading font-bold text-xs sm:text-sm tracking-wider uppercase text-[#F8FAFC]">
            {categoryItem.category}
          </h3>
        </div>

        {/* Frosted glass skill pills with authentic brand icons */}
        <div className="flex flex-wrap gap-2 sm:gap-2.5">
          {categoryItem.skills.map((skill, chipIndex) => (
            <motion.span
              key={skill}
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                    y: [0, chipIndex % 2 === 0 ? -3 : 3, 0],
                  }
              }
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
                delay: (chipIndex % 4) * 0.4,
              }}
              className="will-change-transform inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-[rgba(154,194,240,0.16)] text-[#CBD8E8] font-body text-xs sm:text-sm font-medium hover:border-[rgba(175,212,250,0.42)] hover:text-[#F8FAFC] hover:bg-[#173E73]/30 hover:shadow-[0_0_14px_rgba(165,200,240,0.2)] transition-colors duration-200 cursor-default select-none"
            >
              <BrandIcon name={skill} size={14} onDark />
              <span>{skill}</span>
            </motion.span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function SkillsSection() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section id="skills" className="py-24 px-6 relative overflow-hidden">
      <CyberGrid3D />
      <div className="max-w-[1160px] mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="eyebrow-label mb-3">Core Stack</div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl text-[#F8FAFC] tracking-tight">
            Skills &amp; Expertise
          </h2>
        </div>

        {/* 1. Core Competency Progress Bars */}
        <div className="max-w-3xl mx-auto mb-20 surface-card rounded-[24px] p-7 sm:p-10">
          <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#F8FAFC] mb-8 text-center sm:text-left">
            Core Competencies
          </h3>
          <div className="space-y-6">
            {coreSkillsData.map((item, index) => (
              <ProgressBar
                key={item.name}
                name={item.name}
                value={item.value}
                index={index}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </div>
        </div>

        {/* 2. Tech Stack Groups (Spotlight effect on hover) */}
        <div>
          <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#F8FAFC] mb-8 text-center sm:text-left">
            Tech Stack Directory
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {techStackCategories.map((categoryItem, index) => (
              <CategoryBlock
                key={categoryItem.category}
                categoryItem={categoryItem}
                index={index}
                prefersReducedMotion={prefersReducedMotion}
                isDimmed={hoveredIdx !== null && hoveredIdx !== index}
                onHover={() => setHoveredIdx(index)}
                onLeave={() => setHoveredIdx(null)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
