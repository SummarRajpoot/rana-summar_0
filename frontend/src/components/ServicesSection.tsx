"use client";

import ArchitectureStack3D from "@/components/three-d/ArchitectureStack3D";

import { useState, useEffect, useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useReducedMotion,
  AnimatePresence,
} from "framer-motion";
import {
  Bot,
  MessageSquare,
  Mic,
  Globe,
  Code2,
  BarChart3,
  Rocket,
  GraduationCap,
  Check,
  ArrowRight,
  Zap,
  ShieldCheck,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { BrandIcon } from "@/components/icons/BrandIcon";

const SERVICE_ICON_COLORS: Record<string, string> = {
  "agentic-ai": "#34D399",
  "ai-chatbots": "#38BDF8",
  "voice-speech-ai": "#F472B6",
  "fullstack-web": "#A5C8F0",
  "automation-extraction": "#FBBF24",
  "dashboards-analytics": "#22D3EE",
  "deployment-maintenance": "#F97316",
  "mentorship-tutoring": "#A78BFA",
};

const WHY_ICON_COLORS: Record<string, string> = {
  "Clear Communication": "#38BDF8",
  "Fast Turnaround": "#FBBF24",
  "Clean, Maintainable Code": "#34D399",
  "Post-Delivery Support": "#22C55E",
};

export interface ServiceItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  included: string[];
  icon: LucideIcon;
  numeral: string;
}

export const servicesData: ServiceItem[] = [
  {
    id: "agentic-ai",
    title: "Agentic AI & LLM Systems",
    tagline: "Let's scope it",
    description:
      "Multi-step AI agents that plan, use tools and remember context, built with LangChain and LangGraph on models like Gemini, GPT and Claude.",
    included: [
      "Tool-calling agents connected to your APIs and databases",
      "RAG over your own documents with vector search",
      "Multi-agent workflows with human review steps",
      "Conversation memory and saved state",
      "Prompt design, guardrails and evaluation",
    ],
    icon: Bot,
    numeral: "01",
  },
  {
    id: "ai-chatbots",
    title: "AI Chatbots for Business",
    tagline: "Let's scope it",
    description:
      "Custom website and support chatbots trained on your own content, like the AI assistant running on this website.",
    included: [
      "Chat widget for any website (Next.js / React)",
      "Answers grounded in your FAQs, docs and PDFs",
      "Lead capture with email notifications",
      "English and Urdu / Roman Urdu support",
      "Admin controls and conversation logs",
    ],
    icon: MessageSquare,
    numeral: "02",
  },
  {
    id: "voice-speech-ai",
    title: "Voice & Speech AI",
    tagline: "Let's scope it",
    description:
      "Voice-enabled assistants with speech-to-text, real-time audio streaming, and natural spoken conversational replies.",
    included: [
      "Voice input and spoken responses",
      "Urdu and English language support",
      "Domain-specific knowledge (e.g. agriculture, support)",
      "Integration with web apps",
      "WhatsApp and call integrations on request",
    ],
    icon: Mic,
    numeral: "03",
  },
  {
    id: "fullstack-web",
    title: "Full-Stack Web Development",
    tagline: "Let's scope it",
    description:
      "Fast, responsive Next.js frontends with FastAPI backends and MongoDB, built to be clean, secure and easy to maintain.",
    included: [
      "Next.js, TypeScript and Tailwind CSS interfaces",
      "FastAPI REST APIs",
      "MongoDB database design",
      "Authentication (JWT, Google OAuth)",
      "SEO-friendly, mobile-first, high performance",
    ],
    icon: Globe,
    numeral: "04",
  },
  {
    id: "automation-extraction",
    title: "Automation & Data Extraction",
    tagline: "Let's scope it",
    description:
      "Remove repetitive work with Python scripts, workflow automation and reliable web data extraction.",
    included: [
      "Python and browser automation",
      "Web scraping into clean JSON or CSV",
      "Scheduled jobs with retry handling",
      "Email, Google Sheets and API integrations",
      "Error alerts and run logs",
    ],
    icon: Code2,
    numeral: "05",
  },
  {
    id: "dashboards-analytics",
    title: "Dashboards & Data Analytics",
    tagline: "Let's scope it",
    description:
      "Interactive dashboards that turn raw data into clear insights, like my OutbreakIQ disease surveillance project.",
    included: [
      "Charts, maps and filters",
      "Data cleaning and processing APIs",
      "Live or scheduled data refresh",
      "Role-based views",
      "Export to CSV or PDF",
    ],
    icon: BarChart3,
    numeral: "06",
  },
  {
    id: "deployment-maintenance",
    title: "Deployment, Maintenance & Support",
    tagline: "Let's scope it",
    description:
      "Get your app live and keep it running smoothly after launch.",
    included: [
      "Deployment on Vercel, Render, Hugging Face Spaces or Docker",
      "CI/CD with GitHub Actions",
      "Environment and secrets setup",
      "Bug fixes and performance tuning",
      "Documentation and handover",
    ],
    icon: Rocket,
    numeral: "07",
  },
  {
    id: "mentorship-tutoring",
    title: "Mentorship & Tutoring",
    tagline: "Let's scope it",
    description:
      "One-on-one guidance for students and beginners who want to grow in software and AI.",
    included: [
      "Python, web development and AI fundamentals",
      "Final-year project guidance",
      "GitHub, projects and CV review",
      "Personalised learning roadmap",
      "Code reviews and feedback",
    ],
    icon: GraduationCap,
    numeral: "08",
  },
];

const howIWorkSteps = [
  {
    step: "01",
    title: "Discuss",
    description: "We define goals, scope and timeline.",
  },
  {
    step: "02",
    title: "Plan",
    description: "Clear milestones and a simple proposal.",
  },
  {
    step: "03",
    title: "Build",
    description: "Regular updates and working demos.",
  },
  {
    step: "04",
    title: "Deliver",
    description: "Deployment, documentation and support.",
  },
];

const whyWorkWithMe = [
  {
    title: "Clear Communication",
    icon: MessageSquare,
    description: "Prompt daily updates and transparent expectations.",
  },
  {
    title: "Fast Turnaround",
    icon: Zap,
    description: "Rapid prototyping and disciplined delivery cycles.",
  },
  {
    title: "Clean, Maintainable Code",
    icon: Code2,
    description: "Well-structured, documented, and production-ready.",
  },
  {
    title: "Post-Delivery Support",
    icon: ShieldCheck,
    description: "Deployment assistance and handover support.",
  },
];

interface ServiceCardProps {
  service: ServiceItem;
  index: number;
  onDiscuss: (title: string) => void;
  isDesktop: boolean;
  prefersReducedMotion: boolean;
}

function ServiceCard({
  service,
  index,
  onDiscuss,
  isDesktop,
  prefersReducedMotion,
}: ServiceCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, isHovered: false });
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isExpanded, setIsExpanded] = useState(true);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !isDesktop || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((centerY - y) / centerY) * 4;
    const rotateY = ((x - centerX) / centerX) * 4;

    setTilt({ rotateX, rotateY });
    setMousePos({ x, y, isHovered: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setMousePos((prev) => ({ ...prev, isHovered: false }));
  };

  const Icon = service.icon;

  return (
    <motion.div
      ref={cardRef}
      initial={
        prefersReducedMotion
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 30 }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.7,
        delay: (index % 2) * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform:
          !prefersReducedMotion && isDesktop
            ? `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`
            : undefined,
        transition: "transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="will-change-transform group relative rounded-[20px] surface-card glass-card-interactive p-7 sm:p-9 flex flex-col justify-between overflow-hidden"
    >
      {/* Top specular highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      />

      {/* Mouse Spotlight on Desktop */}
      {mousePos.isHovered && !prefersReducedMotion && isDesktop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[20px] opacity-100 transition-opacity duration-300"
          style={{
            background: `radial-gradient(400px circle at ${mousePos.x}px ${mousePos.y}px, rgba(165, 200, 240, 0.14), transparent 75%)`,
          }}
        />
      )}

      {/* Top Header: Numeral, Icon & Tagline */}
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            {/* Numeral */}
            <span className="font-heading italic font-bold text-2xl sm:text-3xl text-[#7FA6D4]/75 group-hover:text-[#A5C8F0] transition-colors select-none">
              {service.numeral}
            </span>
            <div className="w-12 h-12 rounded-2xl bg-[#071221]/85 border border-[rgba(154,194,240,0.2)] flex items-center justify-center group-hover:border-[#A5C8F0]/50 group-hover:scale-105 transition-all shadow-[0_0_16px_rgba(165,200,240,0.14)]">
              <Icon
                className="w-6 h-6"
                style={{ color: SERVICE_ICON_COLORS[service.id] || "#A5C8F0" }}
              />
            </div>
          </div>

          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-body font-semibold tracking-wider text-[#CBE2FC] bg-[#173E73]/35 border border-[#A5C8F0]/25">
            {service.tagline}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl sm:text-2xl font-bold font-heading text-[#F8FAFC] group-hover:text-[#CBE2FC] transition-colors duration-200 mb-3 leading-snug">
          {service.title}
        </h3>

        {/* Short Description */}
        <p className="text-[#CBD8E8] font-body text-sm sm:text-base leading-relaxed mb-6">
          {service.description}
        </p>

        {/* What's Included Accordion Header */}
        <div className="pt-5 border-t border-[rgba(165,200,240,0.12)] mb-6">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center justify-between w-full text-left text-xs font-body font-bold uppercase tracking-wider text-[#8A9FB8] hover:text-[#A5C8F0] transition-colors mb-3 cursor-pointer"
          >
            <span>What&apos;s Included</span>
            <ChevronDown
              className={`w-4 h-4 text-[#7FA6D4] transition-transform duration-300 ${isExpanded ? "rotate-180" : ""
                }`}
            />
          </button>

          {/* Expandable Bullets with smooth height animation */}
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.ul
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-2.5 overflow-hidden"
              >
                {service.included.map((bullet, bIdx) => (
                  <motion.li
                    key={bIdx}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1, x: 0 }
                        : { opacity: 0, x: -8 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.28,
                      delay: bIdx * 0.04,
                    }}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#CBD8E8] font-body leading-relaxed"
                  >
                    <div className="w-4 h-4 rounded-full bg-[#173E73]/40 border border-[#A5C8F0]/35 flex items-center justify-center text-[#A5C8F0] shrink-0 mt-0.5">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                    <span>{bullet}</span>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom CTA Button (Frosted Glacial Ice-Blue Pill) */}
      <div className="relative z-10 pt-2">
        <Magnetic strength={0.25}>
          <button
            type="button"
            onClick={() => onDiscuss(service.title)}
            className="group/btn relative w-full overflow-hidden rounded-full bg-gradient-to-r from-[#A4C8F7] to-[#C9E1FF] hover:from-[#B8D6FC] hover:to-[#DCEEFF] py-3.5 px-6 font-body font-semibold text-sm sm:text-base text-[#050E1B] border border-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_0_24px_rgba(165,200,240,0.24)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_0_32px_rgba(203,226,252,0.34)] hover:-translate-y-0.5 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Discuss Your Project</span>
            <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </Magnetic>
      </div>
    </motion.div>
  );
}

export function ServicesSection() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    checkDesktop();
    window.addEventListener("resize", checkDesktop);
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 75%"],
  });

  const timelineScale = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const handleDiscussProject = (serviceTitle: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("prefill-contact-service", {
          detail: { service: serviceTitle },
        })
      );
    }

    const subjectInput = document.getElementById(
      "subject"
    ) as HTMLInputElement | null;
    if (subjectInput) {
      subjectInput.value = `I'm interested in: ${serviceTitle}`;
      subjectInput.dispatchEvent(new Event("input", { bubbles: true }));
      subjectInput.dispatchEvent(new Event("change", { bubbles: true }));
    }

    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.hash = "#contact";
    }
  };

  return (
    <section
      id="services"
      className="py-24 px-6 relative overflow-hidden"
    >
      {/* Pre-Blended Radial Glow Background (GPU-friendly) */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle, rgba(41, 91, 153, 0.16) 0%, rgba(10, 31, 61, 0.08) 48%, transparent 74%)",
        }}
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[820px] h-[620px] rounded-full -z-10"
      />

      <ArchitectureStack3D />

      <div className="max-w-[1160px] mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="eyebrow-label mb-4 justify-center">Services</div>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold font-heading text-[#F8FAFC] mb-6 tracking-tight">
            Build smart.{" "}
            <span className="font-heading italic accent-shimmer drop-shadow-[0_2px_18px_rgba(165,200,240,0.28)]">
              Ship real.
            </span>
          </h2>
          <p className="text-[#CBD8E8] font-body text-base md:text-lg leading-relaxed">
            AI agents, full-stack apps and automation, built end to end, tested,
            deployed and handed over with clear documentation.
          </p>
        </div>

        {/* 2-Column Grid of 8 Service Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-8 mb-24">
          {servicesData.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={index}
              onDiscuss={handleDiscussProject}
              isDesktop={isDesktop}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>

        {/* ── METHODOLOGY: HOW I WORK ──────────────────────────── */}
        <div className="mb-24 pt-16 border-t border-[rgba(165,200,240,0.12)] relative" ref={timelineRef}>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="eyebrow-label mb-3 justify-center">Methodology</div>
            <h3 className="text-2xl sm:text-4xl font-bold font-heading text-[#F8FAFC]">
              How I Work
            </h3>
            <p className="text-[#CBD8E8] font-body text-sm sm:text-base mt-2">
              A transparent, high-momentum process from first message to deployment.
            </p>
          </div>

          <div className="relative">
            {/* Desktop Connecting Line that Draws on Scroll */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-7 left-12 right-12 h-0.5 bg-[#A5C8F0]/15 -z-0"
            />
            <motion.div
              aria-hidden="true"
              style={{
                scaleX: prefersReducedMotion ? 1 : timelineScale,
                transformOrigin: "left",
              }}
              className="will-change-transform hidden lg:block absolute top-7 left-12 right-12 h-0.5 bg-gradient-to-r from-[#7FA6D4] via-[#A5C8F0] to-[#D6E8FF] shadow-[0_0_12px_rgba(165,200,240,0.4)] -z-0"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 relative z-10">
              {howIWorkSteps.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 20 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="will-change-transform surface-card glass-card-interactive rounded-[20px] p-6 sm:p-7 flex flex-col items-start relative overflow-hidden group"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  />
                  <div className="w-12 h-12 rounded-2xl bg-[#173E73]/35 border border-[#A5C8F0]/30 text-[#A5C8F0] font-heading font-extrabold text-base flex items-center justify-center shadow-[0_0_16px_rgba(165,200,240,0.16)] mb-5">
                    {item.step}
                  </div>
                  <h4 className="text-lg font-bold font-heading text-[#F8FAFC] mb-2">
                    {item.title}
                  </h4>
                  <p className="text-[#CBD8E8] font-body text-sm leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* ── VALUE PROPOSITION: WHY WORK WITH ME ─────────────── */}
        <div className="mb-24 pt-16 border-t border-[rgba(165,200,240,0.12)]">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="eyebrow-label mb-3 justify-center">Value Proposition</div>
            <h3 className="text-2xl sm:text-4xl font-bold font-heading text-[#F8FAFC]">
              Why Work With Me
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyWorkWithMe.map((tile, idx) => {
              const TileIcon = tile.icon;
              return (
                <motion.div
                  key={tile.title}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 20 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="will-change-transform group relative surface-card glass-card-interactive rounded-[20px] p-6 sm:p-7 flex flex-col justify-start overflow-hidden"
                >
                  {/* Glacial Ice-Blue top border growing from center on hover */}
                  <span className="will-change-transform absolute top-0 left-0 right-0 h-[2px] bg-[#A5C8F0] scale-x-0 group-hover:scale-x-100 transition-transform origin-center duration-300 shadow-[0_0_8px_rgba(165,200,240,0.65)]" />

                  <div className="w-12 h-12 rounded-xl bg-[#071221]/85 border border-[rgba(154,194,240,0.2)] flex items-center justify-center mb-5 shrink-0 shadow-[0_0_14px_rgba(165,200,240,0.14)]">
                    <TileIcon
                      className="w-6 h-6"
                      style={{ color: WHY_ICON_COLORS[tile.title] || "#A5C8F0" }}
                    />
                  </div>
                  <h4 className="text-lg font-bold font-heading text-[#F8FAFC] mb-2">
                    {tile.title}
                  </h4>
                  <p className="text-[#8A9FB8] font-body text-sm leading-relaxed">
                    {tile.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ── "HAVE A PROJECT IN MIND?" CTA ───────────────────── */}
        <div className="surface-card relative rounded-[24px] p-8 sm:p-14 md:p-16 text-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A5C8F0]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 75% 65% at 50% 50%, rgba(41, 91, 153, 0.2) 0%, rgba(165, 200, 240, 0.08) 48%, transparent 74%)",
            }}
            className="absolute inset-0 pointer-events-none"
          />

          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="eyebrow-label mb-4 justify-center">Ready to Commence</div>

            <h3 className="text-3xl sm:text-4xl md:text-5xl font-bold font-heading text-[#F8FAFC] tracking-tight mb-4">
              Have a project in{" "}
              <span className="font-heading italic accent-shimmer drop-shadow-[0_2px_18px_rgba(165,200,240,0.28)]">
                mind?
              </span>
            </h3>

            <p className="text-[#CBD8E8] font-body text-base sm:text-lg mb-9 leading-relaxed">
              Tell me what you need and I&apos;ll reply within 24 hours.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Magnetic strength={0.3}>
                <button
                  type="button"
                  onClick={() => handleDiscussProject("General Inquiry")}
                  className="w-full sm:w-auto relative group/btn overflow-hidden rounded-full bg-gradient-to-r from-[#A4C8F7] to-[#C9E1FF] hover:from-[#B8D6FC] hover:to-[#DCEEFF] px-9 py-4 font-body font-semibold text-base text-[#050E1B] border border-white/40 hover:-translate-y-0.5 active:scale-95 transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_0_28px_rgba(165,200,240,0.28)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_0_34px_rgba(203,226,252,0.38)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Start a Project</span>
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </Magnetic>

              <Magnetic strength={0.3}>
                <a
                  href="https://www.fiverr.com/rana_summar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto rounded-full bg-white/[0.06] border border-[#A5C8F0]/25 text-[#F8FAFC] hover:bg-white/[0.11] hover:border-[#A5C8F0]/45 hover:shadow-[0_10px_26px_-6px_rgba(165,200,240,0.2)] hover:-translate-y-0.5 px-8 py-4 font-body font-semibold text-base transition-all backdrop-blur-md flex items-center justify-center gap-2.5"
                >
                  <BrandIcon name="Fiverr" size={16} />
                  <span>Hire me on Fiverr</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
