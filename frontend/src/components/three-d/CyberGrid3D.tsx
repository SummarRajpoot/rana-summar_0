"use client";

import { useEffect, useRef } from "react";

interface GridParticle {
  x: number;
  y: number;
  z: number;
  speed: number;
  radius: number;
  cyan: boolean;
}

/**
 * Lightweight pure-Canvas 3D perspective glowing cyber-grid floor/horizon
 * fading into Obsidian Navy (#040B14) with slow-drifting luminous particles.
 * Automatically pauses RAF when scrolled out of view or tab is hidden.
 */
export default function CyberGrid3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const isMobileInit = window.innerWidth < 768;
    const particleCount = isMobileInit ? 14 : 26;
    const particles: GridParticle[] = Array.from(
      { length: particleCount },
      (_, idx) => ({
        x: ((idx * 37) % 200) / 100 - 1, // -1 .. 1 deterministic spread
        y: 0.15 + ((idx * 53) % 70) / 100,
        z: 0.2 + ((idx * 29) % 100) / 100,
        speed: 0.035 + ((idx * 17) % 10) * 0.004,
        radius: 1.1 + (idx % 3) * 0.45,
        cyan: idx % 3 === 0,
      })
    );

    let width = 0;
    let height = 0;
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let scrollOffset = 0;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        scrollOffset = (scrollOffset + dt * 0.18) % 1;
      }

      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 768;
      const cx = width * 0.5;
      const horizonY = height * 0.44;
      const floorBottomY = height * 0.98;
      const gridSpan = floorBottomY - horizonY;

      // Subtle horizon glow line
      const horizonGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
      horizonGrad.addColorStop(0, "rgba(30, 75, 133, 0)");
      horizonGrad.addColorStop(0.5, "rgba(165, 200, 240, 0.28)");
      horizonGrad.addColorStop(1, "rgba(30, 75, 133, 0)");
      ctx.strokeStyle = horizonGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Perspective radiating grid lines
      const numCols = isMobile ? 10 : 18;
      ctx.lineWidth = 0.75;
      for (let i = -numCols; i <= numCols; i++) {
        const normX = i / numCols;
        const topX = cx + normX * (width * 0.22);
        const botX = cx + normX * (width * 1.15);
        const edgeFade = Math.max(0.05, 1 - Math.abs(normX) * 0.72);

        const colGrad = ctx.createLinearGradient(topX, horizonY, botX, floorBottomY);
        colGrad.addColorStop(0, "rgba(165, 200, 240, 0)");
        colGrad.addColorStop(0.35, `rgba(139, 188, 235, ${(0.17 * edgeFade).toFixed(3)})`);
        colGrad.addColorStop(1, `rgba(30, 75, 133, ${(0.06 * edgeFade).toFixed(3)})`);

        ctx.strokeStyle = colGrad;
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(botX, floorBottomY);
        ctx.stroke();
      }

      // Perspective horizontal grid lines moving forward cleanly
      const numRows = isMobile ? 7 : 11;
      for (let r = 0; r < numRows; r++) {
        const linearZ = (r + scrollOffset) / numRows;
        const easedY = linearZ * linearZ; // perspective foreshortening
        const py = horizonY + easedY * gridSpan;
        const rowAlpha = Math.sin(linearZ * Math.PI) * 0.2;

        const rowGrad = ctx.createLinearGradient(0, py, width, py);
        rowGrad.addColorStop(0, "rgba(30, 75, 133, 0)");
        rowGrad.addColorStop(0.25, `rgba(139, 188, 235, ${rowAlpha.toFixed(3)})`);
        rowGrad.addColorStop(0.5, `rgba(230, 242, 255, ${(rowAlpha * 1.1).toFixed(3)})`);
        rowGrad.addColorStop(0.75, `rgba(139, 188, 235, ${rowAlpha.toFixed(3)})`);
        rowGrad.addColorStop(1, "rgba(30, 75, 133, 0)");

        ctx.strokeStyle = rowGrad;
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
        ctx.stroke();
      }

      // Slow-drifting floating micro-particles above the cyber-grid
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        if (!prefersReducedMotion) {
          pt.y -= dt * pt.speed;
          if (pt.y < 0.05) {
            pt.y = 0.92;
          }
        }
        const px = cx + pt.x * width * 0.46;
        const py = pt.y * height;
        const alpha = (0.28 + pt.z * 0.42) * Math.sin(pt.y * Math.PI);

        ctx.fillStyle = pt.cyan
          ? `rgba(165, 200, 240, ${(alpha * 0.3).toFixed(3)})`
          : `rgba(30, 75, 133, ${(alpha * 0.35).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, pt.radius * 2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pt.cyan
          ? `rgba(230, 242, 255, ${alpha.toFixed(3)})`
          : `rgba(165, 200, 240, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (!isVisible) return;
      if (now - lastTime >= 28) {
        drawFrame(now);
      }
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    updateSize();
    drawFrame(performance.now());

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting && !document.hidden;
        cancelAnimationFrame(rafId);
        if (isVisible && !prefersReducedMotion) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const handleVisibility = () => {
      isVisible = !document.hidden;
      cancelAnimationFrame(rafId);
      if (isVisible && !prefersReducedMotion) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", updateSize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", updateSize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full block opacity-70" />
    </div>
  );
}
