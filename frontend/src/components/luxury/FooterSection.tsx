"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from "framer-motion";
import { Magnetic } from "@/components/motion/Magnetic";
import { ArrowUp, ArrowRight, Mail, CheckCircle2 } from "lucide-react";
import { BrandIcon } from "@/components/icons/BrandIcon";

const socialLinks = [
  {
    name: "Phone",
    label: "Call",
    href: "tel:+923087322219",
    isExternal: false,
  },
  {
    name: "Email",
    label: "Gmail",
    href: "mailto:ranasummar48@gmail.com",
    isExternal: false,
  },
  {
    name: "GitHub",
    label: "GitHub",
    href: "https://github.com/SummarRajpoot",
    isExternal: true,
  },
  {
    name: "LinkedIn",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/rana-summar-295a1a262/",
    isExternal: true,
  },
  {
    name: "Facebook",
    label: "Facebook",
    href: "https://www.facebook.com/rana.summar.756",
    isExternal: true,
  },
  {
    name: "Fiverr",
    label: "Fiverr",
    href: "https://www.fiverr.com/rana_summar",
    isExternal: true,
  },
  {
    name: "Upwork",
    label: "Upwork",
    href: "https://www.upwork.com/freelancers/ranasummar",
    isExternal: true,
  },
  {
    name: "X (Twitter)",
    label: "X",
    href: "https://x.com/RanaSummar4",
    isExternal: true,
  },
  {
    name: "TikTok",
    label: "TikTok",
    href: "https://www.tiktok.com/@ranasummar_0",
    isExternal: true,
  },
  {
    name: "YouTube",
    label: "YouTube",
    href: "https://www.youtube.com/@ranasummar_0",
    isExternal: true,
  },
  {
    name: "Instagram",
    label: "Instagram",
    href: "https://www.instagram.com/ranasummar_0/",
    isExternal: true,
  },
];

function SocialPillLink({
  social,
}: {
  social: { name: string; label: string; href: string; isExternal: boolean };
}) {
  return (
    <Magnetic strength={0.2}>
      <a
        href={social.href}
        target={social.isExternal ? "_blank" : undefined}
        rel={social.isExternal ? "noopener noreferrer" : undefined}
        title={social.name}
        aria-label={social.name}
        className="inline-flex items-center gap-2 bg-[#F4F7FB] hover:bg-white text-[#0B1526] font-medium text-xs sm:text-[13px] rounded-full px-4 py-2 border border-white/80 shadow-[0_6px_24px_rgba(4,11,20,0.45)] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(165,200,240,0.28)] transition-all duration-200 whitespace-nowrap"
      >
        <BrandIcon name={social.name} size={18} />
        <span>{social.label}</span>
      </a>
    </Magnetic>
  );
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function FooterSection() {
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = useReducedMotion() ?? false;

  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 5500);
  };

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setIsSubscribing(true);
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    try {
      const response = await fetch(`${baseUrl}/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, website: honeypot }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.detail || "Unable to subscribe right now. Please try again.");
      }

      setEmail("");
      showToast(
        data.already_subscribed
          ? "You're already subscribed to updates!"
          : data.message || "Subscribed successfully. Welcome aboard!"
      );
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubscribing(false);
    }
  };

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const pathLength = smoothProgress;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-[#040B14] border-t border-[rgba(165,200,240,0.12)] pt-20 pb-12 px-6 overflow-hidden select-none">
      <div className="max-w-[1160px] mx-auto">
        {/* Giant Outlined Wordmark with Glacial Ice-Blue Hover Glow */}
        <div className="text-center mb-16 overflow-hidden">
          <motion.div
            initial={{ opacity: 0.75 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            className="group inline-block cursor-default"
          >
            <p className="font-heading text-xl sm:text-2xl md:text-3xl font-medium text-[#CBE2FC] mb-4 tracking-wide">
              M.Summar Usman Nasir
            </p>
            <h2
              className="font-heading font-black text-[clamp(2rem,7.5vw,6.5rem)] tracking-tight uppercase leading-none transition-all duration-700 text-transparent hover:text-[#A5C8F0] hover:drop-shadow-[0_0_32px_rgba(165,200,240,0.35)]"
              style={{
                WebkitTextStroke: "1.5px rgba(165, 200, 240, 0.55)",
              }}
            >
              SOFTWARE ENGINEER
            </h2>
          </motion.div>
        </div>

        {/* Obsidian-Navy Glass Email Subscription Card */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card rounded-[24px] p-6 sm:p-8 max-w-2xl mx-auto mb-14 relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/50 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-40 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(41, 91, 153, 0.24) 0%, transparent 72%)",
            }}
          />

          <div className="relative z-10 text-center mb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#173E73]/35 border border-[#A5C8F0]/25 px-3 py-1 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A5C8F0] shadow-[0_0_8px_rgba(165,200,240,0.8)]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#CBE2FC]">
                Stay Updated
              </span>
            </div>
            <h3 className="font-heading font-semibold text-xl sm:text-2xl text-[#F8FAFC] tracking-tight mb-1.5">
              Subscribe to AI &amp; Build Updates
            </h3>
            <p className="text-xs sm:text-sm font-body text-[#8A9FB8] max-w-md mx-auto">
              Occasional notes on new AI agents, open-source releases, and engineering case studies. No spam.
            </p>
          </div>

          <form onSubmit={handleSubscribe} noValidate className="relative z-10 select-text">
            {/* Honeypot anti-bot field */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="newsletter_website">Website</label>
              <input
                type="text"
                id="newsletter_website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Mail
                  className="w-4 h-4 text-[#7FA6D4] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  name="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Enter your email address..."
                  aria-label="Email address for updates"
                  className="w-full bg-[#071221]/90 border border-[rgba(154,194,240,0.18)] focus:border-[#A5C8F0] focus:ring-2 focus:ring-[#A5C8F0]/20 focus:shadow-[0_0_16px_rgba(165,200,240,0.16)] rounded-full pl-11 pr-5 py-3 text-sm text-[#F8FAFC] placeholder:text-[#6B829E] focus:outline-none transition-all font-body select-text"
                />
              </div>

              <button
                type="submit"
                disabled={isSubscribing}
                className="btn-primary-luxury px-6 py-3 rounded-full text-sm font-semibold text-[#050E1B] inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-all"
              >
                {isSubscribing ? (
                  <span className="w-4 h-4 border-2 border-[#050E1B] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Subscribe</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {errorMessage && (
              <p className="mt-2.5 text-center sm:text-left text-xs text-rose-300 font-body px-2">
                {errorMessage}
              </p>
            )}

            <AnimatePresence>
              {toastMessage && (
                <motion.div
                  role="status"
                  aria-live="polite"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#173E73]/40 border border-[#A5C8F0]/30 text-[#CBE2FC] text-xs sm:text-sm font-body shadow-[0_8px_24px_rgba(2,8,18,0.45)]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#A5C8F0] shrink-0" />
                  <span>{toastMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </motion.div>

        {/* Social & Freelance Luminous Frosted-White Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-3.5 mb-14 max-w-4xl mx-auto">
          {socialLinks.map((social) => (
            <SocialPillLink key={social.name} social={social} />
          ))}
        </div>

        {/* Bottom Row: Copyright, Nav Links & Back to Top with circular progress */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-[rgba(165,200,240,0.12)] text-xs sm:text-sm text-[#8A9FB8]">
          <p className="font-body">
            &copy; {new Date().getFullYear()} Rana Summar. All rights reserved.
          </p>

          <div className="flex items-center gap-6 font-semibold">
            <Link href="#projects" className="hover:text-[#A5C8F0] transition-colors">
              Projects
            </Link>
            <Link href="#contact" className="hover:text-[#A5C8F0] transition-colors">
              Contact
            </Link>
            <Link href="/story" className="hover:text-[#A5C8F0] transition-colors">
              My Story
            </Link>
          </div>

          {/* Back to top button with circular progress ring */}
          <button
            type="button"
            onClick={scrollToTop}
            className="group flex items-center gap-2.5 text-xs font-semibold text-[#CBD8E8] hover:text-[#A5C8F0] transition-colors cursor-pointer"
          >
            <span>Back to Top</span>
            <div className="relative w-8 h-8 flex items-center justify-center">
              <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  className="stroke-[#A5C8F0]/20 fill-none"
                  strokeWidth="2.5"
                />
                {!prefersReducedMotion && (
                  <motion.circle
                    cx="18"
                    cy="18"
                    r="15"
                    className="stroke-[#A5C8F0] fill-none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    style={{
                      pathLength,
                    }}
                  />
                )}
              </svg>
              <ArrowUp className="w-3.5 h-3.5 text-[#A5C8F0] absolute group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </button>
        </div>
      </div>
    </footer>
  );
}

