"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  SiGithub,
  SiFiverr,
  SiUpwork,
  SiX,
  SiYoutube,
  SiInstagram,
  SiTiktok,
  SiFacebook,
  SiGmail,
  SiWhatsapp,
  SiNextdotjs,
  SiReact,
  SiFastapi,
  SiFlask,
  SiPython,
  SiTypescript,
  SiJavascript,
  SiNodedotjs,
  SiTailwindcss,
  SiFramer,
  SiMongodb,
  SiPostgresql,
  SiMysql,
  SiSupabase,
  SiDocker,
  SiVercel,
  SiRender,
  SiCplusplus,
  SiGit,
  SiGithubactions,
  SiLangchain,
  SiLanggraph,
  SiGooglegemini,
  SiHuggingface,
  SiAnthropic,
  SiClaude,
  SiN8N,
  SiLinux,
  SiRailway,
  SiHtml5,
  SiCss,
  SiGoogle,
  SiMeta,
  SiAmd,
  SiCisco,
  SiSelenium,
  SiPandas,
} from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import { RiOpenaiFill } from "react-icons/ri";
import { VscVscode } from "react-icons/vsc";
import {
  Award,
  Bot,
  Braces,
  Brain,
  Briefcase,
  Code2,
  Cpu,
  Database,
  FileSearch,
  GitBranch,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Mic,
  Phone,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Theater,
  Volume2,
  Workflow,
} from "lucide-react";

export interface BrandIconProps {
  name: string;
  size?: number;
  className?: string;
  /**
   * Set true when rendering pure-black / dark brand icons (Next.js, GitHub, X, TikTok, Vercel, Railway, AMD, etc.)
   * directly on dark Obsidian Navy cards so they sit inside a crisp bg-white/95 micro-badge with zero color alteration.
   */
  onDark?: boolean;
}

function wrapDarkContrast(node: ReactNode, onDark: boolean) {
  if (!onDark) return node;
  return (
    <span className="inline-flex items-center justify-center rounded-full bg-white/95 p-[2.5px] shadow-[0_1px_4px_rgba(0,0,0,0.35)] shrink-0 leading-none">
      {node}
    </span>
  );
}

export function BrandIcon({ name, size = 18, className = "", onDark = false }: BrandIconProps) {
  const key = name.trim().toLowerCase();
  const baseStyle: CSSProperties = { width: size, height: size, flexShrink: 0 };

  // ── Social & Freelance Platforms (Official Simple Icons / FontAwesome) ──
  if (key === "github" || key.includes("git / github") || key.includes("github api")) {
    return wrapDarkContrast(
      <SiGithub size={size} style={{ ...baseStyle, color: "#181717" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("github actions") || key === "ci/cd") {
    return <SiGithubactions size={size} style={{ ...baseStyle, color: "#2088FF" }} className={className} aria-hidden="true" />;
  }
  if (key === "git") {
    return <SiGit size={size} style={{ ...baseStyle, color: "#F05032" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("linkedin")) {
    return <FaLinkedin size={size} style={{ ...baseStyle, color: "#0A66C2" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("fiverr")) {
    const fiverrW = Math.max(size + 8, 26);
    const fiverrH = Math.max(size, 18);
    return (
      <SiFiverr
        size={fiverrW}
        style={{ width: fiverrW, height: fiverrH, flexShrink: 0, color: "#1DBF73" }}
        className={className}
        aria-hidden="true"
      />
    );
  }
  if (key.includes("upwork")) {
    const upworkSize = Math.max(size, 20);
    return (
      <SiUpwork
        size={upworkSize}
        style={{ width: upworkSize, height: upworkSize, flexShrink: 0, color: "#14A800" }}
        className={className}
        aria-hidden="true"
      />
    );
  }
  if (key === "x" || key.includes("twitter") || key === "x (twitter)") {
    return wrapDarkContrast(
      <SiX size={size} style={{ ...baseStyle, color: "#000000" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("youtube")) {
    return <SiYoutube size={size} style={{ ...baseStyle, color: "#FF0000" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("instagram")) {
    return <SiInstagram size={size} style={{ ...baseStyle, color: "#E4405F" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("tiktok")) {
    return wrapDarkContrast(
      <SiTiktok size={size} style={{ ...baseStyle, color: "#000000" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("facebook")) {
    return <SiFacebook size={size} style={{ ...baseStyle, color: "#1877F2" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("gmail") || key.includes("email")) {
    return <SiGmail size={size} style={{ ...baseStyle, color: "#EA4335" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("whatsapp")) {
    return <SiWhatsapp size={size} style={{ ...baseStyle, color: "#25D366" }} className={className} aria-hidden="true" />;
  }
  if (key === "phone" || key === "call") {
    return (
      <Phone
        size={size}
        strokeWidth={2}
        style={{ ...baseStyle, color: onDark ? "#38BDF8" : "#0284C7" }}
        className={className}
        aria-hidden="true"
      />
    );
  }

  // ── Institutions & Issuers ────────────────────────────────────────────────
  if (key.includes("amd") || key.includes("lablab")) {
    return wrapDarkContrast(
      <SiAmd size={size} style={{ ...baseStyle, color: "#000000" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("cisco")) {
    return <SiCisco size={size} style={{ ...baseStyle, color: "#1BA0D7" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("meta")) {
    return <SiMeta size={size} style={{ ...baseStyle, color: "#0467DF" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("harvard")) {
    return <GraduationCap size={size} strokeWidth={2} style={{ ...baseStyle, color: "#E11D48" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("saylani")) {
    return <GraduationCap size={size} strokeWidth={2} style={{ ...baseStyle, color: "#16A34A" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("chase value")) {
    return <Briefcase size={size} strokeWidth={2} style={{ ...baseStyle, color: "#D97706" }} className={className} aria-hidden="true" />;
  }

  // ── AI, LLM & Agent Ecosystem ─────────────────────────────────────────────
  if (key.includes("langgraph")) {
    return wrapDarkContrast(
      <SiLanggraph size={size} style={{ ...baseStyle, color: "#1C3C3C" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("langchain")) {
    return wrapDarkContrast(
      <SiLangchain size={size} style={{ ...baseStyle, color: "#1C3C3C" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("gemini") || key.includes("google gemini")) {
    return <SiGooglegemini size={size} style={{ ...baseStyle, color: "#4285F4" }} className={className} aria-hidden="true" />;
  }
  if (key === "google") {
    return <SiGoogle size={size} style={{ ...baseStyle, color: "#4285F4" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("claude")) {
    return <SiClaude size={size} style={{ ...baseStyle, color: "#D97757" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("anthropic")) {
    return <SiAnthropic size={size} style={{ ...baseStyle, color: "#D97757" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("openai") || key.includes("gpt")) {
    return <RiOpenaiFill size={size} style={{ ...baseStyle, color: "#10A37F" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("hugging face") || key.includes("hf spaces")) {
    return <SiHuggingface size={size} style={{ ...baseStyle, color: "#FFD21E" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("groq") || key.includes("llama")) {
    return <Cpu size={size} strokeWidth={2} style={{ ...baseStyle, color: "#F55036" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("tavily")) {
    return <Search size={size} strokeWidth={2} style={{ ...baseStyle, color: "#0284C7" }} className={className} aria-hidden="true" />;
  }

  // ── Frameworks, Languages & Databases ─────────────────────────────────────
  if (key.includes("next.js") || key === "nextjs") {
    return wrapDarkContrast(
      <SiNextdotjs size={size} style={{ ...baseStyle, color: "#000000" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("react")) {
    return <SiReact size={size} style={{ ...baseStyle, color: onDark ? "#61DAFB" : "#0891B2" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("typescript") || key === "ts") {
    return <SiTypescript size={size} style={{ ...baseStyle, color: "#3178C6" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("javascript") || key.includes("es6")) {
    return <SiJavascript size={size} style={{ ...baseStyle, color: onDark ? "#F7DF1E" : "#D97706" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("python") || key.includes("customtkinter") || key.includes("tkinter")) {
    return <SiPython size={size} style={{ ...baseStyle, color: "#3776AB" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("fastapi")) {
    return <SiFastapi size={size} style={{ ...baseStyle, color: "#009688" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("flask")) {
    return wrapDarkContrast(
      <SiFlask size={size} style={{ ...baseStyle, color: "#000000" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("node.js") || key === "nodejs") {
    return <SiNodedotjs size={size} style={{ ...baseStyle, color: "#5FA04E" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("tailwind")) {
    return <SiTailwindcss size={size} style={{ ...baseStyle, color: "#06B6D4" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("framer")) {
    return <SiFramer size={size} style={{ ...baseStyle, color: "#0055FF" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("html")) {
    return <SiHtml5 size={size} style={{ ...baseStyle, color: "#E34F26" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("css")) {
    return <SiCss size={size} style={{ ...baseStyle, color: "#1572B6" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("c++") || key === "cpp") {
    return <SiCplusplus size={size} style={{ ...baseStyle, color: "#00599C" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("mongodb")) {
    return <SiMongodb size={size} style={{ ...baseStyle, color: "#47A248" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("postgresql") || key.includes("postgres") || key.includes("neon")) {
    return <SiPostgresql size={size} style={{ ...baseStyle, color: "#4169E1" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("mysql")) {
    return <SiMysql size={size} style={{ ...baseStyle, color: "#4479A1" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("supabase")) {
    return <SiSupabase size={size} style={{ ...baseStyle, color: "#3ECF8E" }} className={className} aria-hidden="true" />;
  }

  // ── Cloud, DevOps & Automation Tools ──────────────────────────────────────
  if (key.includes("docker")) {
    return <SiDocker size={size} style={{ ...baseStyle, color: "#2496ED" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("vercel")) {
    return wrapDarkContrast(
      <SiVercel size={size} style={{ ...baseStyle, color: "#000000" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("render")) {
    return wrapDarkContrast(
      <SiRender size={size} style={{ ...baseStyle, color: "#000000" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("railway")) {
    return wrapDarkContrast(
      <SiRailway size={size} style={{ ...baseStyle, color: "#0B0D0E" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("linux")) {
    return wrapDarkContrast(
      <SiLinux size={size} style={{ ...baseStyle, color: "#FCC624" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("n8n")) {
    return <SiN8N size={size} style={{ ...baseStyle, color: "#EA4B71" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("vs code") || key.includes("vscode")) {
    return <VscVscode size={size} style={{ ...baseStyle, color: "#007ACC" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("playwright")) {
    return <Theater size={size} strokeWidth={2} style={{ ...baseStyle, color: "#2EAD33" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("selenium")) {
    return <SiSelenium size={size} style={{ ...baseStyle, color: "#43B02A" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("pandas")) {
    return wrapDarkContrast(
      <SiPandas size={size} style={{ ...baseStyle, color: "#150458" }} className={className} aria-hidden="true" />,
      onDark
    );
  }
  if (key.includes("beautifulsoup")) {
    return <Code2 size={size} strokeWidth={2} style={{ ...baseStyle, color: "#0284C7" }} className={className} aria-hidden="true" />;
  }

  // ── Conceptual & Domain-Accurate Icons (lucide-react strokeWidth=2) ──────
  if (key.includes("rest api") || key === "api" || key.includes("apis")) {
    return <Braces size={size} strokeWidth={2} style={{ ...baseStyle, color: "#0EA5E9" }} className={className} aria-hidden="true" />;
  }
  if (key === "sql" || key.includes("database")) {
    return <Database size={size} strokeWidth={2} style={{ ...baseStyle, color: "#7FA6D4" }} className={className} aria-hidden="true" />;
  }
  if (key === "rag") {
    return <FileSearch size={size} strokeWidth={2} style={{ ...baseStyle, color: "#7C3AED" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("prompt")) {
    return <Terminal size={size} strokeWidth={2} style={{ ...baseStyle, color: "#DB2777" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("agentic") || key.includes("ai agent")) {
    return <Bot size={size} strokeWidth={2} style={{ ...baseStyle, color: "#10B981" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("speech-to-text")) {
    return <Mic size={size} strokeWidth={2} style={{ ...baseStyle, color: "#DB2777" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("text-to-speech") || key.includes("voice")) {
    return <Volume2 size={size} strokeWidth={2} style={{ ...baseStyle, color: "#0284C7" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("scraping") || key.includes("extraction")) {
    return <Globe size={size} strokeWidth={2} style={{ ...baseStyle, color: "#D97706" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("problem solving") || key.includes("data structures")) {
    return <GitBranch size={size} strokeWidth={2} style={{ ...baseStyle, color: "#7C3AED" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("full-stack")) {
    return <Layers size={size} strokeWidth={2} style={{ ...baseStyle, color: "#7FA6D4" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("automation") || key.includes("workflow")) {
    return <Workflow size={size} strokeWidth={2} style={{ ...baseStyle, color: "#D97706" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("machine learning") || key.includes("ml")) {
    return <Brain size={size} strokeWidth={2} style={{ ...baseStyle, color: "#9333EA" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("ui/ux") || key.includes("dashboard") || key.includes("analytics")) {
    return <LayoutDashboard size={size} strokeWidth={2} style={{ ...baseStyle, color: "#0284C7" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("deploy")) {
    return <Rocket size={size} strokeWidth={2} style={{ ...baseStyle, color: "#EA580C" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("security") || key.includes("cyber")) {
    return <ShieldCheck size={size} strokeWidth={2} style={{ ...baseStyle, color: "#16A34A" }} className={className} aria-hidden="true" />;
  }
  if (key.includes("software engineering") || key.includes("hackathon")) {
    return <Award size={size} strokeWidth={2} style={{ ...baseStyle, color: "#D97706" }} className={className} aria-hidden="true" />;
  }

  return <Sparkles size={size} strokeWidth={2} style={{ ...baseStyle, color: "#A5C8F0" }} className={className} aria-hidden="true" />;
}
