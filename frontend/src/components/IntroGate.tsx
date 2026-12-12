"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import type { IntroStageCaption } from "@/components/three-d/MacBookIntro3D";
import styles from "./IntroGate.module.css";

const MacBookIntro3D = dynamic(
  () =>
    import("@/components/three-d/MacBookIntro3D").then(
      (mod) => mod.MacBookIntro3D
    ),
  { ssr: false }
);

export type IntroPhase = "intro" | "exiting" | "done";

interface IntroContextType {
  phase: IntroPhase;
  ready: boolean;
  skipIntro: () => void;
}

const IntroContext = createContext<IntroContextType>({
  phase: "intro",
  ready: false,
  skipIntro: () => {},
});

export const useIntro = () => useContext(IntroContext);

const SAFETY_MAX_INTRO_MS = 10500;
const EXIT_DURATION_S = 0.65;

export function IntroGate({ children }: { children: React.ReactNode }) {
  // Phase starts at "intro" cleanly matching SSR HTML to prevent hydration warnings
  const [phase, setPhase] = useState<IntroPhase>("intro");
  const [bootstrapped, setBootstrapped] = useState(false);
  const [caption, setCaption] = useState<IntroStageCaption>(
    "INITIALIZING STUDIO"
  );
  const [hudFadedOut, setHudFadedOut] = useState(false);

  const finishedRef = useRef(false);
  const captionRef = useRef<IntroStageCaption>("INITIALIZING STUDIO");
  const hudFadedRef = useRef(false);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const lockScroll = useCallback(() => {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }, []);

  const unlockScroll = useCallback(() => {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }, []);

  const handleExitComplete = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem("introSeen", "true");
    } catch {}
    document.documentElement.classList.add("intro-seen");
    setPhase("done");
    unlockScroll();
    window.dispatchEvent(new CustomEvent("preloader-finished"));
  }, [unlockScroll]);

  const startExit = useCallback(() => {
    hudFadedRef.current = true;
    setHudFadedOut(true);
    setPhase((prev) => (prev === "intro" ? "exiting" : prev));
  }, []);

  const handleFallback = useCallback(() => {
    handleExitComplete();
  }, [handleExitComplete]);

  const handleFrameProgress = useCallback(
    (progress01: number, nextCaption: IntroStageCaption) => {
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, progress01))})`;
      }
      if (nextCaption !== captionRef.current) {
        captionRef.current = nextCaption;
        setCaption(nextCaption);
      }
      if (progress01 >= 0.85 && !hudFadedRef.current) {
        hudFadedRef.current = true;
        setHudFadedOut(true);
      }
    },
    []
  );

  // Initial client check: bypass immediately for repeat navigation or reduced motion
  useEffect(() => {
    let rafId: number | null = null;
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const forceIntro =
        searchParams.get("intro") === "1" || searchParams.get("intro") === "true";
      const hasSeen = sessionStorage.getItem("introSeen") === "true";
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isSearchCrawler =
        /Googlebot|Google-InspectionTool|AdsBot-Google|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|Applebot|facebookexternalhit|Twitterbot|LinkedInBot/i.test(
          navigator.userAgent || ""
        );

      if (!forceIntro && (hasSeen || prefersReduced || isSearchCrawler)) {
        try {
          sessionStorage.setItem("introSeen", "true");
        } catch {}
        document.documentElement.classList.add("intro-seen");
        rafId = requestAnimationFrame(() => {
          finishedRef.current = true;
          setPhase("done");
          unlockScroll();
        });
        return () => {
          if (rafId !== null) cancelAnimationFrame(rafId);
        };
      }

      document.documentElement.classList.remove("intro-seen");
      rafId = requestAnimationFrame(() => {
        lockScroll();
        setBootstrapped(true);
      });
    } catch {
      rafId = requestAnimationFrame(() => {
        lockScroll();
        setBootstrapped(true);
      });
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [lockScroll, unlockScroll]);

  // Safety guard: never leave a visitor stuck on intro if tab is throttled
  useEffect(() => {
    if (!bootstrapped || phase !== "intro") return;
    const safetyTimer = window.setTimeout(() => {
      startExit();
    }, SAFETY_MAX_INTRO_MS);
    return () => window.clearTimeout(safetyTimer);
  }, [bootstrapped, phase, startExit]);

  // Keep scroll locked until handover completes
  useEffect(() => {
    if (phase === "done") {
      unlockScroll();
      return;
    }
    lockScroll();
  }, [phase, lockScroll, unlockScroll]);

  // Backup timer if Framer exit animation callback doesn't fire
  useEffect(() => {
    if (phase !== "exiting") return;
    const fallback = window.setTimeout(() => {
      handleExitComplete();
    }, Math.round(EXIT_DURATION_S * 1000) + 140);
    return () => window.clearTimeout(fallback);
  }, [phase, handleExitComplete]);

  // Escape key shortcut to skip cleanly
  useEffect(() => {
    if (phase !== "intro") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        startExit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, startExit]);

  return (
    <IntroContext.Provider
      value={{ phase, ready: phase === "done", skipIntro: startExit }}
    >
      <AnimatePresence>
        {phase !== "done" && (
          <motion.div
            id="intro-overlay"
            role="status"
            aria-label="3D MacBook Pro portfolio intro"
            className={styles.overlay}
            initial={false}
            animate={
              phase === "exiting"
                ? { opacity: 0, scale: 1.03 }
                : { opacity: 1, scale: 1 }
            }
            transition={{
              duration: phase === "exiting" ? EXIT_DURATION_S : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            onAnimationComplete={() => {
              if (phase === "exiting") {
                handleExitComplete();
              }
            }}
          >
            <span className="sr-only">
              Opening Rana Summar portfolio, Full-Stack AI Developer
            </span>

            {bootstrapped && (
              <MacBookIntro3D
                onComplete={startExit}
                onFallback={handleFallback}
                onFrameProgress={handleFrameProgress}
              />
            )}

            {/* Subtle edge vignette framing the 3D scene */}
            <div className={styles.vignette} aria-hidden="true" />

            {/* Subtle bottom-center monospace stage caption */}
            <div
              className={styles.captionWrap}
              style={{ opacity: hudFadedOut || phase !== "intro" ? 0 : 1 }}
              aria-hidden="true"
            >
              <span className={styles.captionDot} />
              <span className={styles.captionText}>{caption}</span>
            </div>

            {/* Bottom-right Skip Intro pill */}
            {phase === "intro" && (
              <button
                type="button"
                onClick={startExit}
                className={styles.skipBtn}
                aria-label="Skip intro"
                title="Press Esc to skip"
              >
                <span>Skip Intro</span>
                <span aria-hidden="true" className={styles.skipArrow}>
                  →
                </span>
              </button>
            )}

            {/* Ultra-thin 2px bottom Glacial Ice-Blue progress hairline */}
            <div
              className={styles.progressTrack}
              style={{ opacity: hudFadedOut || phase !== "intro" ? 0 : 1 }}
              aria-hidden="true"
            >
              <div ref={progressFillRef} className={styles.progressFill} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        id="site-wrapper"
        className={
          phase === "intro"
            ? styles.siteWrapperHidden
            : styles.siteWrapperVisible
        }
        style={{
          visibility: phase === "intro" ? "hidden" : "visible",
        }}
        inert={phase !== "done" ? true : undefined}
        aria-hidden={phase !== "done"}
      >
        {children}
      </div>
    </IntroContext.Provider>
  );
}
