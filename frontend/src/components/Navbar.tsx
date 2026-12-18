"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { useIntro } from "@/components/IntroGate";

const primaryLinks = [
  { name: "Services", href: "#services" },
  { name: "Projects", href: "#projects" },
  { name: "Experience", href: "#experience" },
  { name: "About", href: "#about" },
];

const moreLinks = [
  { name: "Education", href: "#education" },
  { name: "My Self", href: "#myself" },
  { name: "Skills", href: "#skills" },
  { name: "Certificates", href: "#certificates" },
  { name: "Testimonials", href: "#testimonials" },
];

const allSectionLinks = [...primaryLinks, ...moreLinks, { name: "Contact", href: "#contact" }];

export function Navbar() {
  const { phase } = useIntro();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [activeSection, setActiveSection] = useState("");
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const lastScrollYRef = useRef(0);
  const isScrolledRef = useRef(false);
  const isVisibleRef = useRef(true);
  const moreRef = useRef<HTMLDivElement>(null);

  // Scroll detection via ref + RAF (zero per-pixel React re-renders or listener churn)
  useEffect(() => {
    let rafId = 0;

    const updateOnScroll = () => {
      rafId = 0;
      const currentScrollY = window.scrollY;
      const nextScrolled = currentScrollY > 40;
      if (nextScrolled !== isScrolledRef.current) {
        isScrolledRef.current = nextScrolled;
        setIsScrolled(nextScrolled);
      }

      if (currentScrollY > 150) {
        const delta = currentScrollY - lastScrollYRef.current;
        if (delta > 12 && isVisibleRef.current) {
          isVisibleRef.current = false;
          setIsVisible(false);
          setIsMoreOpen(false);
        } else if (delta < -12 && !isVisibleRef.current) {
          isVisibleRef.current = true;
          setIsVisible(true);
        }
      } else {
        if (!isVisibleRef.current) {
          isVisibleRef.current = true;
          setIsVisible(true);
        }
        setActiveSection((prev) => (prev === "" ? prev : ""));
      }

      lastScrollYRef.current = currentScrollY;
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Active section observer
  useEffect(() => {
    const sectionIds = allSectionLinks.map((l) => l.href.replace("#", ""));
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (window.scrollY < 150) {
            setActiveSection("");
            return;
          }
          if (entry.isIntersecting) {
            setActiveSection(`#${id}`);
          }
        },
        { threshold: 0.25, rootMargin: "-80px 0px -40% 0px" }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  // Close More dropdown on click outside or Escape
  useEffect(() => {
    if (!isMoreOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMoreOpen(false);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMoreOpen]);

  if (phase === "intro") return null;

  const isMoreActive = moreLinks.some((l) => l.href === activeSection);

  return (
    <>
      <motion.header
        initial={{ y: 0 }}
        animate={{
          y: isVisible ? 0 : -88,
          opacity: isVisible ? 1 : 0,
        }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className={`will-change-transform fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${isScrolled
          ? "bg-[#040B14]/86 border-[rgba(165,200,240,0.14)] shadow-[0_14px_38px_-14px_rgba(2,8,18,0.88)]"
          : "bg-[#040B14]/65 border-[rgba(165,200,240,0.08)]"
          }`}
      >
        <div className="max-w-[1160px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Minimalist Brand Wordmark */}
          <Link
            href="#home"
            className="font-heading font-medium text-lg sm:text-[19px] tracking-[-0.025em] text-[#F8FAFC] hover:opacity-90 transition-opacity shrink-0"
            aria-label="Rana Summar - Home"
          >
            Rana Summar
          </Link>

          {/* Center Minimal Navigation + Glass More Dropdown */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1.5"
          >
            {primaryLinks.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative px-3.5 py-1.5 rounded-full text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-200 ${isActive ? "text-[#F8FAFC]" : "text-[#8A9FB8] hover:text-[#F8FAFC]"
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-white/[0.07] border border-[#A5C8F0]/35 shadow-[inset_0_1px_0_rgba(214,233,255,0.09)] -z-10"
                    />
                  )}
                  {link.name}
                </Link>
              );
            })}

            {/* More Dropdown */}
            <div ref={moreRef} className="relative">
              <button
                type="button"
                aria-expanded={isMoreOpen}
                aria-haspopup="menu"
                onClick={() => setIsMoreOpen((prev) => !prev)}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-200 cursor-pointer ${isMoreActive || isMoreOpen
                  ? "text-[#F8FAFC] bg-white/[0.06] border border-[#A5C8F0]/30"
                  : "text-[#8A9FB8] hover:text-[#F8FAFC] border border-transparent"
                  }`}
              >
                <span>More</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#7FA6D4] transition-transform duration-200 ${isMoreOpen ? "rotate-180" : ""
                    }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {isMoreOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="will-change-transform absolute left-1/2 -translate-x-1/2 mt-3 w-48 rounded-2xl bg-[rgba(11,24,43,0.92)] backdrop-blur-xl border border-[rgba(154,194,240,0.18)] shadow-[inset_0_1px_0_rgba(214,233,255,0.09),0_20px_48px_-12px_rgba(2,8,18,0.9)] p-1.5"
                  >
                    {moreLinks.map((item) => {
                      const active = activeSection === item.href;
                      return (
                        <Link
                          key={item.name}
                          role="menuitem"
                          href={item.href}
                          onClick={() => setIsMoreOpen(false)}
                          className={`flex items-center justify-between px-3.5 py-2 rounded-xl text-[13px] font-medium transition-colors ${active
                            ? "bg-[#A5C8F0]/15 text-[#F8FAFC] border border-[#A5C8F0]/30"
                            : "text-[#CBD8E8] hover:text-[#F8FAFC] hover:bg-white/[0.06]"
                            }`}
                        >
                          <span>{item.name}</span>
                          {active && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#A5C8F0] shadow-[0_0_6px_rgba(165,200,240,0.75)]" />
                          )}
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right Dark Frosted Glass Let's Talk Pill + Mobile Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Magnetic strength={0.2}>
              <Link
                href="#contact"
                className="inline-flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.11] px-5 py-2 text-xs sm:text-[13px] font-medium text-[#F8FAFC] border border-[#A5C8F0]/25 hover:border-[#A5C8F0]/45 shadow-[inset_0_1px_0_rgba(214,233,255,0.09)] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap"
              >
                Let&apos;s talk
              </Link>
            </Magnetic>

            <button
              type="button"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[rgba(154,194,240,0.18)] bg-white/[0.05] text-[#F8FAFC] hover:border-[#A5C8F0]/45 p-1.5 focus:outline-none transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              <motion.div
                animate={{ rotate: isMobileMenuOpen ? 90 : 0 }}
                transition={{ duration: 0.25 }}
              >
                {isMobileMenuOpen ? (
                  <svg className="w-5 h-5 text-[#A5C8F0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </motion.div>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Full-Screen Glass Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-[#040B14]/95 backdrop-blur-xl pt-24 pb-12 px-6 lg:hidden flex flex-col justify-between overflow-y-auto"
          >
            <nav className="flex flex-col items-center gap-3.5 my-auto">
              {[...primaryLinks, ...moreLinks].map((link, idx) => {
                const isActive = activeSection === link.href;
                return (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.03 * idx, duration: 0.3 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`font-heading text-xl font-medium transition-colors ${isActive ? "text-[#A5C8F0]" : "text-[#F8FAFC] hover:text-[#CBE2FC]"
                        }`}
                    >
                      {link.name}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32, duration: 0.3 }}
              className="mt-8 w-full max-w-xs mx-auto"
            >
              <Link
                href="#contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full py-3 rounded-full text-center text-sm font-medium text-[#F8FAFC] bg-white/[0.06] hover:bg-white/[0.11] border border-[#A5C8F0]/25"
              >
                Let&apos;s talk
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
