"use client";

import { useEffect, useRef } from "react";

interface GlobePoint {
  x: number;
  y: number;
  z: number;
  isHub: boolean;
}

interface SignalArc {
  fromIdx: number;
  toIdx: number;
  t: number;
  speed: number;
  cyan: boolean;
}

/**
 * Lightweight pure-Canvas 3D slow-spinning dotted wireframe globe with
 * glowing electric-blue signal arcs symbolizing global remote collaboration.
 * Automatically pauses RAF when scrolled out of view or tab is hidden.
 */
export default function SignalGlobe3D() {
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
    const dotCount = isMobileInit ? 90 : 155;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    const points: GlobePoint[] = Array.from({ length: dotCount }, (_, i) => {
      const y = 1 - (i / (dotCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      return {
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        isHub: i % 17 === 0,
      };
    });

    const hubIndices = points
      .map((p, idx) => (p.isHub ? idx : -1))
      .filter((idx) => idx >= 0);

    const arcs: SignalArc[] = [];
    for (let i = 0; i < hubIndices.length - 1; i++) {
      arcs.push({
        fromIdx: hubIndices[i],
        toIdx: hubIndices[(i + 2) % hubIndices.length],
        t: (i * 0.23) % 1,
        speed: 0.24 + (i % 3) * 0.06,
        cyan: i % 2 === 0,
      });
    }

    let width = 0;
    let height = 0;
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let yaw = 0;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (
      px: number,
      py: number,
      pz: number,
      radius: number,
      cx: number,
      cy: number
    ) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const rx = px * cosY - pz * sinY;
      const rz = px * sinY + pz * cosY;

      const tilt = 0.24;
      const cosX = Math.cos(tilt);
      const sinX = Math.sin(tilt);
      const ry = py * cosX - rz * sinX;
      const fz = py * sinX + rz * cosX;

      const fov = 3.6;
      const scale = fov / (fov + fz);
      const depth = (fz + 1) * 0.5; // ~0 (back) .. 1 (front), note fz>0 is back? Wait: +z away => larger fov/(fov+fz) is smaller when fz>0.
      const frontness = Math.max(0, Math.min(1, 1 - depth));
      return {
        sx: cx + rx * radius * scale,
        sy: cy + ry * radius * scale,
        frontness,
      };
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        yaw += dt * 0.14;
      }

      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 768;
      const radius = Math.min(width, height) * (isMobile ? 0.34 : 0.36);
      const cx = isMobile ? width * 0.5 : width * 0.72;
      const cy = height * 0.52;

      // Subtle atmospheric meridian outer ring
      ctx.strokeStyle = "rgba(165, 200, 240, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.02, 0, Math.PI * 2);
      ctx.stroke();

      // Dotted Fibonacci globe vertices
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const p = project(pt.x, pt.y, pt.z, radius, cx, cy);
        const alpha = 0.08 + p.frontness * (pt.isHub ? 0.65 : 0.35);

        if (pt.isHub && p.frontness > 0.35) {
          ctx.fillStyle = `rgba(30, 75, 133, ${(alpha * 0.45).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 5.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = pt.isHub
          ? `rgba(230, 242, 255, ${alpha.toFixed(3)})`
          : `rgba(139, 188, 235, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, pt.isHub ? 2.1 : 1.25, 0, Math.PI * 2);
        ctx.fill();
      }

      // Great-circle elevated signal arcs between hub nodes
      for (let a = 0; a < arcs.length; a++) {
        const arc = arcs[a];
        if (!prefersReducedMotion) {
          arc.t = (arc.t + dt * arc.speed) % 1;
        }

        const pA = points[arc.fromIdx];
        const pB = points[arc.toIdx];
        if (!pA || !pB) continue;

        const steps = 18;
        ctx.beginPath();
        let avgFront = 0;
        for (let s = 0; s <= steps; s++) {
          const frac = s / steps;
          // Lerp + normalize & elevate outward
          const lx = pA.x + (pB.x - pA.x) * frac;
          const ly = pA.y + (pB.y - pA.y) * frac;
          const lz = pA.z + (pB.z - pA.z) * frac;
          const len = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1;
          const archLift = 1 + Math.sin(frac * Math.PI) * 0.24;
          const proj = project(
            (lx / len) * archLift,
            (ly / len) * archLift,
            (lz / len) * archLift,
            radius,
            cx,
            cy
          );
          avgFront += proj.frontness;
          if (s === 0) ctx.moveTo(proj.sx, proj.sy);
          else ctx.lineTo(proj.sx, proj.sy);
        }
        avgFront /= steps + 1;
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = arc.cyan
          ? `rgba(165, 200, 240, ${(0.06 + avgFront * 0.22).toFixed(3)})`
          : `rgba(139, 188, 235, ${(0.05 + avgFront * 0.18).toFixed(3)})`;
        ctx.stroke();

        // Traveling signal pulse along the arc
        if (!prefersReducedMotion) {
          const frac = arc.t;
          const lx = pA.x + (pB.x - pA.x) * frac;
          const ly = pA.y + (pB.y - pA.y) * frac;
          const lz = pA.z + (pB.z - pA.z) * frac;
          const len = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1;
          const archLift = 1 + Math.sin(frac * Math.PI) * 0.24;
          const pkt = project(
            (lx / len) * archLift,
            (ly / len) * archLift,
            (lz / len) * archLift,
            radius,
            cx,
            cy
          );
          if (pkt.frontness > 0.25) {
            ctx.fillStyle = arc.cyan
              ? `rgba(230, 242, 255, ${(pkt.frontness * 0.88).toFixed(3)})`
              : `rgba(165, 200, 240, ${(pkt.frontness * 0.82).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(pkt.sx, pkt.sy, 2.0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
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
          "radial-gradient(ellipse 80% 80% at 62% 52%, black 35%, rgba(0,0,0,0.4) 74%, transparent 98%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 80% 80% at 62% 52%, black 35%, rgba(0,0,0,0.4) 74%, transparent 98%)",
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full block opacity-75" />
    </div>
  );
}
