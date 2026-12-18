"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useIntro } from "@/components/IntroGate";

export function CustomCursor() {
  const { phase } = useIntro();
  const [isVisible, setIsVisible] = useState(false);
  const [cursorType, setCursorType] = useState<"default" | "hover" | "view" | "drag">("default");
  const [isPointerDevice, setIsPointerDevice] = useState(false);
  const isVisibleRef = useRef(false);
  const cursorTypeRef = useRef<"default" | "hover" | "view" | "drag">("default");

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springConfig = { damping: 25, stiffness: 250, mass: 0.5 };
  const ringX = useSpring(mouseX, springConfig);
  const ringY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Only enable on desktop pointer devices
    const mediaQuery = window.matchMedia("(pointer: fine)");
    if (!mediaQuery.matches) return;
    const rafId = requestAnimationFrame(() => setIsPointerDevice(true));

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const viewEl = target.closest('[data-cursor="view"]');
      const dragEl = target.closest('[data-cursor="drag"]');
      const interactiveEl = target.closest('a, button, input, textarea, select, [role="button"]');

      const nextType = viewEl ? "view" : dragEl ? "drag" : interactiveEl ? "hover" : "default";
      if (nextType !== cursorTypeRef.current) {
        cursorTypeRef.current = nextType;
        setCursorType(nextType);
      }
    };

    const handleMouseLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      isVisibleRef.current = true;
      setIsVisible(true);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [mouseX, mouseY]);

  if (!isPointerDevice) return null;

  const ringSizes = {
    default: { width: 36, height: 36, bg: "rgba(165, 200, 240, 0)", border: "rgba(165, 200, 240, 0.42)" },
    hover: { width: 52, height: 52, bg: "rgba(165, 200, 240, 0.12)", border: "#A5C8F0" },
    view: { width: 68, height: 68, bg: "rgba(11, 24, 43, 0.9)", border: "#A5C8F0" },
    drag: { width: 68, height: 68, bg: "rgba(11, 24, 43, 0.9)", border: "#A5C8F0" },
  };

  const currentSize = ringSizes[cursorType];

  if (phase === "intro") return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9995] overflow-hidden">
      {/* Central 8px Ice-Blue Dot */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          scale: cursorType === "view" || cursorType === "drag" ? 0 : 1,
          opacity: isVisible ? 1 : 0,
        }}
        transition={{ duration: 0.15 }}
        className="w-2 h-2 rounded-full bg-[#A5C8F0] shadow-[0_0_8px_rgba(165,200,240,0.7)]"
      />

      {/* Lagging 36px Ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          width: currentSize.width,
          height: currentSize.height,
          backgroundColor: currentSize.bg,
          borderColor: currentSize.border,
          opacity: isVisible ? 1 : 0,
        }}
        transition={{
          width: { duration: 0.22, ease: [0.22, 0.7, 0.2, 1] },
          height: { duration: 0.22, ease: [0.22, 0.7, 0.2, 1] },
          backgroundColor: { duration: 0.2 },
          borderColor: { duration: 0.2 },
          opacity: { duration: 0.15 },
        }}
        className="rounded-full border flex items-center justify-center backdrop-blur-[1px]"
      >
        {cursorType === "view" && (
          <span className="text-[11px] font-semibold text-[#CBE2FC] uppercase tracking-wider font-body">
            View
          </span>
        )}
        {cursorType === "drag" && (
          <span className="text-[11px] font-semibold text-[#CBE2FC] uppercase tracking-wider font-body">
            Drag
          </span>
        )}
      </motion.div>
    </div>
  );
}

