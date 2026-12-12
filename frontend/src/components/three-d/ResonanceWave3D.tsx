"use client";

import { useEffect, useRef } from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface SignalArc {
  p0: Vec3;
  p1: Vec3;
  p2: Vec3;
  t: number;
  speed: number;
  iceWhite: boolean;
}

interface StarlightMote {
  x: number;
  y: number;
  z: number;
  speedY: number;
  size: number;
  phase: number;
  alpha: number;
}

/**
 * Pure GPU-friendly 3D-projected Canvas visual for TestimonialsSection.
 * Features undulating fluid 3D silk resonance wave ribbons, volumetric Studio
 * Cobalt aurora clouds, sweeping shooting signal arcs, and bokeh starlight.
 */
export function ResonanceWave3D({ className = "" }: { className?: string }) {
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

    let width = 0;
    let height = 0;
    let isMobile = false;
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    let arcs: SignalArc[] = [];
    let motes: StarlightMote[] = [];

    const buildScene = () => {
      const arcSpecs: [Vec3, Vec3, Vec3, number, boolean][] = [
        [
          { x: -3.8, y: -1.15, z: -0.9 },
          { x: -0.3, y: 1.55, z: -1.5 },
          { x: 3.8, y: -0.75, z: -0.7 },
          0.16,
          true,
        ],
        [
          { x: 3.7, y: 1.1, z: -1.2 },
          { x: 0.2, y: -1.3, z: -1.8 },
          { x: -3.7, y: 0.85, z: -0.8 },
          0.13,
          false,
        ],
        [
          { x: -3.4, y: 0.4, z: -1.4 },
          { x: 0.4, y: 1.8, z: -0.6 },
          { x: 3.5, y: 0.25, z: -1.2 },
          0.19,
          true,
        ],
      ];
      arcs = arcSpecs.slice(0, isMobile ? 2 : 3).map(([p0, p1, p2, speed, ice], i) => ({
        p0,
        p1,
        p2,
        t: (i * 0.34) % 1,
        speed,
        iceWhite: ice,
      }));

      const moteCount = isMobile ? 20 : 38;
      motes = Array.from({ length: moteCount }, (_, i) => ({
        x: (((i * 67) % 100) / 100 - 0.5) * 7.6,
        y: (((i * 41) % 100) / 100 - 0.5) * 4.0,
        z: (((i * 53) % 100) / 100 - 0.5) * 3.2,
        speedY: 0.06 + (i % 6) * 0.012,
        size: 1.1 + (i % 5) * 0.55,
        phase: i * 0.72,
        alpha: 0.22 + (i % 5) * 0.07,
      }));
    };

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      isMobile = width < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScene();
    };

    const project = (
      v: Vec3,
      scaleX: number,
      scaleY: number,
      yawOffset: number,
      pitchOffset: number
    ) => {
      const cosY = Math.cos(yawOffset);
      const sinY = Math.sin(yawOffset);
      const rx = v.x * cosY - v.z * sinY;
      const rz = v.x * sinY + v.z * cosY;

      const cosX = Math.cos(pitchOffset);
      const sinX = Math.sin(pitchOffset);
      const ry = v.y * cosX - rz * sinX;
      const fz = v.y * sinX + rz * cosX;

      const fov = 5.8;
      const perspective = fov / Math.max(1.2, fov + fz + 2.1);
      return {
        sx: width * 0.5 + rx * scaleX * perspective,
        sy: height * 0.5 + ry * scaleY * perspective,
        depth: perspective,
      };
    };

    const edgeLuminosity = (sx: number) => {
      if (isMobile) return 0.54;
      const dist = Math.abs(sx - width * 0.5) / Math.max(width * 0.5, 1);
      return 0.28 + 0.94 * Math.min(1, dist * 1.42);
    };

    const quadBezier3D = (p0: Vec3, p1: Vec3, p2: Vec3, t: number): Vec3 => {
      const omt = 1 - t;
      return {
        x: omt * omt * p0.x + 2 * omt * t * p1.x + t * t * p2.x,
        y: omt * omt * p0.y + 2 * omt * t * p1.y + t * t * p2.y,
        z: omt * omt * p0.z + 2 * omt * t * p1.z + t * t * p2.z,
      };
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        elapsed += dt;
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;
      }

      ctx.clearRect(0, 0, width, height);

      const scaleX = width * (isMobile ? 0.34 : 0.24);
      const scaleY = height * 0.25;
      const yawOffset = mouseX * 0.14;
      const pitchOffset = 0.22 + mouseY * 0.08;

      // 1. Volumetric Studio Cobalt Aurora Clouds (slow breathing & gentle sway)
      const swayL = Math.sin(elapsed * 0.45) * 0.03;
      const swayR = Math.cos(elapsed * 0.38) * 0.03;

      const auroraLeft = ctx.createRadialGradient(
        width * (0.14 + swayL),
        height * 0.38,
        14,
        width * (0.14 + swayL),
        height * 0.38,
        width * (isMobile ? 0.58 : 0.38)
      );
      auroraLeft.addColorStop(0, "rgba(30, 75, 133, 0.24)");
      auroraLeft.addColorStop(0.5, "rgba(23, 62, 115, 0.1)");
      auroraLeft.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = auroraLeft;
      ctx.fillRect(0, 0, width, height);

      const auroraRight = ctx.createRadialGradient(
        width * (0.86 + swayR),
        height * 0.62,
        14,
        width * (0.86 + swayR),
        height * 0.62,
        width * (isMobile ? 0.58 : 0.38)
      );
      auroraRight.addColorStop(0, "rgba(30, 75, 133, 0.24)");
      auroraRight.addColorStop(0.5, "rgba(23, 62, 115, 0.1)");
      auroraRight.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = auroraRight;
      ctx.fillRect(0, 0, width, height);

      // 2. Fluid 3D Silk Resonance Wave Ribbons & Crest Particle Mesh
      const ribbonCount = isMobile ? 5 : 8;
      const cols = isMobile ? 18 : 28;
      const waveGrid: Array<Array<{ sx: number; sy: number; depth: number; crest: number }>> = [];

      for (let r = 0; r < ribbonCount; r++) {
        const rowNorm = r / Math.max(1, ribbonCount - 1);
        const zBase = (rowNorm - 0.5) * 2.6;
        const yBase = 0.52 + (rowNorm - 0.5) * 1.15;
        const rowPts: Array<{ sx: number; sy: number; depth: number; crest: number }> = [];

        for (let c = 0; c <= cols; c++) {
          const colNorm = c / cols;
          const x = (colNorm - 0.5) * 7.6;

          const waveA = Math.sin(x * 0.92 + elapsed * 0.95 + r * 0.55) * 0.32;
          const waveB = Math.cos(x * 0.54 - elapsed * 0.65 + zBase * 1.15) * 0.22;
          const wy = yBase + waveA + waveB;

          const p = project({ x, y: wy, z: zBase }, scaleX, scaleY, yawOffset, pitchOffset);
          const crest = clamp01((-(waveA + waveB) + 0.54) / 1.08);
          rowPts.push({ ...p, crest });
        }
        waveGrid.push(rowPts);
      }

      // Faint cross-mesh filaments linking adjacent silk ribbons
      ctx.lineWidth = 0.7;
      for (let r = 0; r < ribbonCount - 1; r++) {
        for (let c = 0; c <= cols; c += 2) {
          const a = waveGrid[r][c];
          const b = waveGrid[r + 1][c];
          const clarity = edgeLuminosity((a.sx + b.sx) * 0.5);
          ctx.strokeStyle = `rgba(139, 188, 235, ${0.1 * clarity * clampAlpha(a.depth)})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }

      // Flowing primary silk wave ribbons & glowing crest nodes
      for (let r = 0; r < ribbonCount; r++) {
        const pts = waveGrid[r];
        for (let c = 0; c < pts.length - 1; c++) {
          const p0 = pts[c];
          const p1 = pts[c + 1];
          const clarity = edgeLuminosity((p0.sx + p1.sx) * 0.5);
          const crestBoost = 0.65 + 0.35 * ((p0.crest + p1.crest) * 0.5);
          const depthA = clampAlpha(p0.depth);

          ctx.strokeStyle =
            r % 2 === 0
              ? `rgba(165, 200, 240, ${0.26 * clarity * crestBoost * depthA})`
              : `rgba(139, 188, 235, ${0.2 * clarity * crestBoost * depthA})`;
          ctx.lineWidth = 1.05 * Math.min(1.2, p0.depth);
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }

        // Glowing crest nodes along wave peaks
        for (let c = 0; c < pts.length; c += 2) {
          const pt = pts[c];
          if (pt.crest < 0.52) continue;
          const clarity = edgeLuminosity(pt.sx);
          const peakStrength = (pt.crest - 0.52) / 0.48;
          const depthA = clampAlpha(pt.depth);
          const nodeR = (1.4 + peakStrength * 1.6) * pt.depth;

          ctx.fillStyle =
            peakStrength > 0.55
              ? `rgba(230, 242, 255, ${0.68 * clarity * depthA})`
              : `rgba(165, 200, 240, ${0.52 * clarity * depthA})`;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, nodeR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Sweeping Luminous Shooting Signal Arcs
      for (const arc of arcs) {
        if (!prefersReducedMotion) {
          arc.t = (arc.t + dt * arc.speed) % 1;
        }
        const arcSteps = isMobile ? 22 : 34;
        for (let i = 0; i < arcSteps; i++) {
          const pA = project(
            quadBezier3D(arc.p0, arc.p1, arc.p2, i / arcSteps),
            scaleX,
            scaleY,
            yawOffset,
            pitchOffset
          );
          const pB = project(
            quadBezier3D(arc.p0, arc.p1, arc.p2, (i + 1) / arcSteps),
            scaleX,
            scaleY,
            yawOffset,
            pitchOffset
          );
          const clarity = edgeLuminosity((pA.sx + pB.sx) * 0.5);
          ctx.strokeStyle = `rgba(139, 188, 235, ${0.1 * clarity * clampAlpha(pA.depth)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(pA.sx, pA.sy);
          ctx.lineTo(pB.sx, pB.sy);
          ctx.stroke();
        }

        // Tapered Shooting Signal Comet along arc
        const tailLen = 6;
        for (let k = tailLen; k >= 0; k--) {
          const trailT = (arc.t - k * 0.015 + 1) % 1;
          const p = project(
            quadBezier3D(arc.p0, arc.p1, arc.p2, trailT),
            scaleX,
            scaleY,
            yawOffset,
            pitchOffset
          );
          const clarity = edgeLuminosity(p.sx);
          const falloff = (1 - k / (tailLen + 1)) * clarity;

          if (k === 0) {
            const haloR = isMobile ? 7.5 : 10.5;
            const g = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, haloR);
            g.addColorStop(
              0,
              arc.iceWhite
                ? `rgba(230, 242, 255, ${0.95 * clarity})`
                : `rgba(165, 200, 240, ${0.88 * clarity})`
            );
            g.addColorStop(0.5, `rgba(139, 188, 235, ${0.3 * clarity})`);
            g.addColorStop(1, "rgba(4, 11, 20, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, haloR, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = arc.iceWhite
              ? `rgba(230, 242, 255, ${0.42 * falloff})`
              : `rgba(165, 200, 240, ${0.34 * falloff})`;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, 1.7 * (1 - k * 0.12), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 4. Drifting Multi-Depth Bokeh Starlight Motes
      for (const m of motes) {
        if (!prefersReducedMotion) {
          m.y -= dt * m.speedY;
          if (m.y < -2.0) m.y = 2.0;
        }
        const p = project(
          { x: m.x, y: m.y, z: m.z },
          scaleX,
          scaleY,
          yawOffset * 0.65,
          pitchOffset * 0.65
        );
        const clarity = edgeLuminosity(p.sx);
        const twinkle = 0.72 + 0.28 * Math.sin(elapsed * 2.2 + m.phase);
        ctx.fillStyle = `rgba(203, 226, 252, ${m.alpha * clarity * twinkle * clampAlpha(p.depth)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, m.size * p.depth, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (!isVisible) return;
      drawFrame(now);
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

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    window.addEventListener("resize", updateSize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", updateSize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`}
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full opacity-80" />
    </div>
  );
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function clampAlpha(depth: number): number {
  return Math.max(0.22, Math.min(1, (depth - 0.45) * 1.45));
}
