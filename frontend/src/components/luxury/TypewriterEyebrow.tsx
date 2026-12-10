"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useIntro } from "@/components/IntroGate";

interface TypewriterEyebrowProps {
  text?: string;
  speed?: number;
  delay?: number;
  className?: string;
  start?: boolean;
}

export function TypewriterEyebrow({
  text = "FULL-STACK AI DEVELOPER",
  speed = 45,
  delay = 200,
  className = "",
  start = true,
}: TypewriterEyebrowProps) {
  const { ready } = useIntro();
  const [displayedText, setDisplayedText] = useState("");
  const prefersReducedMotion = useReducedMotion() ?? false;
  const shouldStart = start && ready;

  useEffect(() => {
    if (!shouldStart || prefersReducedMotion) return;

    let timeoutId: NodeJS.Timeout;
    let currentIndex = 0;

    const startTyping = () => {
      timeoutId = setInterval(() => {
        if (currentIndex <= text.length) {
          setDisplayedText(text.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(timeoutId);
        }
      }, speed);
    };

    const initialDelay = setTimeout(startTyping, delay);

    return () => {
      clearTimeout(initialDelay);
      clearInterval(timeoutId);
    };
  }, [text, speed, delay, prefersReducedMotion, shouldStart]);

  const shownText = !shouldStart ? "" : prefersReducedMotion ? text : displayedText;

  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-full bg-[rgba(11,24,43,0.72)] backdrop-blur-md border border-[rgba(154,194,240,0.16)] shadow-[inset_0_1px_0_rgba(214,233,255,0.09),0_8px_24px_-8px_rgba(2,8,18,0.68)] px-4 py-1.5 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#CBE2FC] ${className}`}
    >
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-full bg-[#A5C8F0] shadow-[0_0_10px_rgba(165,200,240,0.75)] shrink-0"
      />
      <span>{shownText}</span>
      <span className="inline-block w-[2px] h-[0.9em] bg-[#A5C8F0] animate-pulse ml-0.5 align-middle" />
    </div>
  );
}
