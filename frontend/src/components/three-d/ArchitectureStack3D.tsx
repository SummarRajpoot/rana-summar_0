"use client";

import { useEffect, useRef } from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface LayerSpec {
  baseY: number;
  size: number;
  phase: number;
  accent: "cyan" | "blue" | "indigo";
}

/**
 * Lightweight pure-Canvas 3D isometric holographic architecture stack
 * symbolizing Frontend UI -> FastAPI -> AI Agents -> Cloud layers.
 * Automatically pauses RAF when scrolled offscreen or tab is hidden.
 */
export default function ArchitectureStack3D() {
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

    const layers: LayerSpec[] = [
      { baseY: -1.15, size: 1.05, phase: 0.0, accent: "cyan" },
      { baseY: -0.38, size: 1.18, phase: 1.4, accent: "blue" },
      { baseY: 0.38, size: 1.28, phase: 2.8, accent: "blue" },
      { baseY: 1.15, size: 1.38, phase: 4.2, accent: "indigo" },
    ];

    let width = 0;
    let height = 0;
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let yaw = 0.62;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (v: Vec3, scale: number, cx: number, cy: number) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const rx = v.x * cosY - v.z * sinY;
      const rz = v.x * sinY + v.z * cosY;

      const tiltX = 0.56; // Isometric elevation pitch
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const ry = v.y * cosX - rz * sinX;
      const fz = v.y * sinX + rz * cosX;

      const fov = 6.2;
      const perspective = fov / (fov + fz + 1.8);
      return {
        sx: cx + rx * scale * perspective,
        sy: cy + ry * scale * perspective,
        depth: perspective,
      };
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        yaw += dt * 0.09;
      }

      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 768;
      const scale = Math.min(width, height) * (isMobile ? 0.25 : 0.28);
      const cx = isMobile ? width * 0.52 : width * 0.78;
      const cy = height * 0.5;
      const t = now * 0.0012;

      const projectedCorners: Array<ReturnType<typeof project>[]> = [];

      // Subtle vertical data beams linking corners across layers
      layers.forEach((layer) => {
        const floatY = prefersReducedMotion
          ? layer.baseY
          : layer.baseY + Math.sin(t + layer.phase) * 0.075;
        const s = layer.size;
        const corners: Vec3[] = [
          { x: -s, y: floatY, z: -s },
          { x: s, y: floatY, z: -s },
          { x: s, y: floatY, z: s },
          { x: -s, y: floatY, z: s },
        ];
        projectedCorners.push(corners.map((c) => project(c, scale, cx, cy)));
      });

      // Vertical spine connectors between layers
      ctx.lineWidth = 0.8;
      for (let cornerIdx = 0; cornerIdx < 4; cornerIdx++) {
        for (let l = 0; l < projectedCorners.length - 1; l++) {
          const pTop = projectedCorners[l][cornerIdx];
          const pBot = projectedCorners[l + 1][cornerIdx];
          ctx.strokeStyle = "rgba(165, 200, 240, 0.12)";
          ctx.beginPath();
          ctx.moveTo(pTop.sx, pTop.sy);
          ctx.lineTo(pBot.sx, pBot.sy);
          ctx.stroke();
        }
      }

      // Draw translucent isometric holographic plates + wireframe sub-grids
      layers.forEach((layer, idx) => {
        const pts = projectedCorners[idx];
        const floatY = prefersReducedMotion
          ? layer.baseY
          : layer.baseY + Math.sin(t + layer.phase) * 0.075;
        const s = layer.size;

        const strokeColor =
          layer.accent === "cyan"
            ? "rgba(230, 242, 255, 0.28)"
            : layer.accent === "blue"
              ? "rgba(165, 200, 240, 0.24)"
              : "rgba(139, 188, 235, 0.20)";

        const fillColor =
          layer.accent === "cyan"
            ? "rgba(165, 200, 240, 0.032)"
            : "rgba(30, 75, 133, 0.045)";

        ctx.beginPath();
        ctx.moveTo(pts[0].sx, pts[0].sy);
        ctx.lineTo(pts[1].sx, pts[1].sy);
        ctx.lineTo(pts[2].sx, pts[2].sy);
        ctx.lineTo(pts[3].sx, pts[3].sy);
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();
        ctx.lineWidth = 1.0;
        ctx.strokeStyle = strokeColor;
        ctx.stroke();

        // Inner micro-grid lines (skip dense lines on mobile for crisp perf)
        const subDiv = isMobile ? 2 : 3;
        ctx.lineWidth = 0.65;
        ctx.strokeStyle = "rgba(165, 200, 240, 0.09)";
        for (let i = 1; i < subDiv; i++) {
          const frac = -s + (2 * s * i) / subDiv;
          const a = project({ x: frac, y: floatY, z: -s }, scale, cx, cy);
          const b = project({ x: frac, y: floatY, z: s }, scale, cx, cy);
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();

          const c = project({ x: -s, y: floatY, z: frac }, scale, cx, cy);
          const d = project({ x: s, y: floatY, z: frac }, scale, cx, cy);
          ctx.beginPath();
          ctx.moveTo(c.sx, c.sy);
          ctx.lineTo(d.sx, d.sy);
          ctx.stroke();
        }

        // Corner beacon dots
        pts.forEach((pt) => {
          ctx.fillStyle = "rgba(230, 242, 255, 0.44)";
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        });
      });

      // Traveling signal packet along center vertical axis
      if (!prefersReducedMotion) {
        const packetProgress = (now * 0.00045) % 1;
        const packetY = -1.25 + packetProgress * 2.5;
        const centerPt = project({ x: 0, y: packetY, z: 0 }, scale, cx, cy);
        ctx.fillStyle = "rgba(30, 75, 133, 0.34)";
        ctx.beginPath();
        ctx.arc(centerPt.sx, centerPt.sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(230, 242, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(centerPt.sx, centerPt.sy, 2.2, 0, Math.PI * 2);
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
          "radial-gradient(ellipse 85% 80% at 65% 50%, black 30%, rgba(0,0,0,0.45) 70%, transparent 98%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 85% 80% at 65% 50%, black 30%, rgba(0,0,0,0.45) 70%, transparent 98%)",
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full block opacity-75" />
    </div>
  );
}
