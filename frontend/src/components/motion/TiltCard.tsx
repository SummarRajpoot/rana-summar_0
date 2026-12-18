"use client";

import { useEffect, useRef, ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

interface TiltCardProps {
  children: ReactNode;
  maxTilt?: number;
  className?: string;
  glareOpacity?: number;
  dataCursor?: string;
}

/**
 * Zero-rerender GPU 3D perspective card with cursor-tracking specular glare.
 * Mutates DOM transform & radial glare via requestAnimationFrame so mouse sweeps
 * never trigger React state re-renders.
 */
export function TiltCard({
  children,
  maxTilt = 5.5,
  className = "",
  glareOpacity = 0.16,
  dataCursor,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      const centerX = rect.width * 0.5;
      const centerY = rect.height * 0.5;
      const rotX = ((centerY - y) / centerY) * maxTilt;
      const rotY = ((x - centerX) / centerX) * maxTilt;

      card.style.transition = "transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)";
      card.style.transform = `perspective(1050px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(0)`;

      if (glareRef.current) {
        const glareX = ((x / rect.width) * 100).toFixed(1);
        const glareY = ((y / rect.height) * 100).toFixed(1);
        glareRef.current.style.opacity = String(glareOpacity);
        glareRef.current.style.background = `radial-gradient(circle 340px at ${glareX}% ${glareY}%, rgba(203, 226, 252, 0.22), rgba(41, 91, 153, 0.08) 45%, transparent 72%)`;
      }
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const card = cardRef.current;
    if (card) {
      card.style.transition = "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)";
      card.style.transform = "perspective(1050px) rotateX(0deg) rotateY(0deg) translateZ(0)";
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor={dataCursor}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transformStyle: "preserve-3d",
              transform: "perspective(1050px) rotateX(0deg) rotateY(0deg) translateZ(0)",
            }
      }
      className={`will-change-transform group/tilt relative overflow-hidden ${className}`}
    >
      {/* Glacial Ice-Blue specular glare effect */}
      {!prefersReducedMotion && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
          style={{ opacity: 0 }}
        />
      )}
      {children}
    </div>
  );
}
