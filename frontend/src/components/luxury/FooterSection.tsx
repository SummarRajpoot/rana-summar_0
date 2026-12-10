"use client";

import Link from "next/link";
import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";
import { Magnetic } from "@/components/motion/Magnetic";
import { ArrowUp } from "lucide-react";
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

export function FooterSection() {
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = useReducedMotion() ?? false;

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

