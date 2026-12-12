"use client";

import { useEffect, useRef } from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface HelixPacket {
  strand: 0 | 1;
  t: number;
  speed: number;
  iceWhite: boolean;
}

interface DustMote {
  x: number;
  y: number;
  z: number;
  speedY: number;
  radius: number;
  alpha: number;
  phase: number;
}

interface TiltRing {
  rx: number;
  ry: number;
  tiltX: number;
  tiltZ: number;
  yOffset: number;
  speed: number;
}

/**
 * Pure GPU-friendly 3D-projected Canvas visual for EducationSection.
 * Features ascending double helix ribbons, synaptic rungs, rising data packets,
 * tilted depth rings, and soft bokeh dust with automatic offscreen/hidden pausing.
 */
export function ChronosHelix3D({ className = "" }: { className?: string }) {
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

    let packets: HelixPacket[] = [];
    let dust: DustMote[] = [];

    const rings: TiltRing[] = [
      { rx: 2.25, ry: 0.72, tiltX: 0.42, tiltZ: -0.24, yOffset: -0.85, speed: 0.14 },
      { rx: 2.55, ry: 0.85, tiltX: -0.36, tiltZ: 0.28, yOffset: 0.1, speed: -0.11 },
      { rx: 2.1, ry: 0.68, tiltX: 0.48, tiltZ: 0.16, yOffset: 0.92, speed: 0.16 },
    ];

    const buildSceneData = () => {
      const packetCount = isMobile ? 9 : 16;
      packets = Array.from({ length: packetCount }, (_, i) => ({
        strand: (i % 2) as 0 | 1,
        t: (i / packetCount) % 1,
        speed: 0.08 + ((i * 17) % 10) * 0.008,
        iceWhite: i % 3 === 0,
      }));

      const dustCount = isMobile ? 22 : 42;
      dust = Array.from({ length: dustCount }, (_, i) => ({
        x: (((i * 73) % 100) / 100 - 0.5) * 6.2,
        y: (((i * 41) % 100) / 100 - 0.5) * 4.2,
        z: (((i * 59) % 100) / 100 - 0.5) * 3.4,
        speedY: 0.09 + ((i * 13) % 10) * 0.012,
        radius: 1.2 + (i % 4) * 0.65,
        alpha: 0.22 + (i % 5) * 0.08,
        phase: i * 0.65,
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
      buildSceneData();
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
      const perspective = fov / Math.max(1.2, fov + fz + 2.0);
      return {
        sx: width * 0.5 + rx * scaleX * perspective,
        sy: height * 0.5 + ry * scaleY * perspective,
        depth: perspective,
      };
    };

    const centerClarityFactor = (sx: number) => {
      if (isMobile) return 0.55;
      const dist = Math.abs(sx - width * 0.5) / Math.max(width * 0.5, 1);
      return 0.34 + 0.88 * Math.min(1, dist * 1.45);
    };

    const getHelixPoint = (
      strand: 0 | 1,
      tNorm: number,
      twistPhase: number
    ): Vec3 => {
      const turns = 1.85;
      const angle = tNorm * Math.PI * 2 * turns + twistPhase + strand * Math.PI;
      const radiusX = isMobile ? 1.25 : 2.15;
      const radiusZ = isMobile ? 0.85 : 1.25;
      const spanY = 2.35;
      return {
        x: Math.cos(angle) * radiusX,
        y: (0.5 - tNorm) * spanY * 2,
        z: Math.sin(angle) * radiusZ,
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
      const scaleY = height * 0.23;
      const yawOffset = mouseX * 0.16;
      const pitchOffset = 0.14 + mouseY * 0.09;
      const twistPhase = elapsed * 0.28;

      // 1. Soft Studio Cobalt Flank Washes on empty left & right margins
      const leftGlow = ctx.createRadialGradient(
        width * 0.14,
        height * 0.42,
        10,
        width * 0.14,
        height * 0.42,
        width * (isMobile ? 0.55 : 0.36)
      );
      leftGlow.addColorStop(0, "rgba(30, 75, 133, 0.2)");
      leftGlow.addColorStop(0.55, "rgba(23, 62, 115, 0.08)");
      leftGlow.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = leftGlow;
      ctx.fillRect(0, 0, width, height);

      const rightGlow = ctx.createRadialGradient(
        width * 0.86,
        height * 0.58,
        10,
        width * 0.86,
        height * 0.58,
        width * (isMobile ? 0.55 : 0.36)
      );
      rightGlow.addColorStop(0, "rgba(30, 75, 133, 0.2)");
      rightGlow.addColorStop(0.55, "rgba(23, 62, 115, 0.08)");
      rightGlow.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = rightGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. Floating Tilted Depth Rings
      for (const ring of rings) {
        const segs = isMobile ? 36 : 56;
        const ringRot = elapsed * ring.speed;
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const theta = (i / segs) * Math.PI * 2 + ringRot;
          const lx = Math.cos(theta) * ring.rx;
          const lz = Math.sin(theta) * ring.ry;

          // Apply ring local tilts
          const y1 = -lz * Math.sin(ring.tiltX);
          const z1 = lz * Math.cos(ring.tiltX);
          const x2 = lx * Math.cos(ring.tiltZ) - y1 * Math.sin(ring.tiltZ);
          const y2 = lx * Math.sin(ring.tiltZ) + y1 * Math.cos(ring.tiltZ) + ring.yOffset;

          const p = project({ x: x2, y: y2, z: z1 }, scaleX, scaleY, yawOffset, pitchOffset);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = "rgba(165, 200, 240, 0.1)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      // 3. Dual 3D Ascending Helix Strands + Synaptic Rungs
      const steps = isMobile ? 22 : 34;
      const strand0Pts: ReturnType<typeof project>[] = [];
      const strand1Pts: ReturnType<typeof project>[] = [];

      for (let i = 0; i <= steps; i++) {
        const tNorm = i / steps;
        strand0Pts.push(
          project(getHelixPoint(0, tNorm, twistPhase), scaleX, scaleY, yawOffset, pitchOffset)
        );
        strand1Pts.push(
          project(getHelixPoint(1, tNorm, twistPhase), scaleX, scaleY, yawOffset, pitchOffset)
        );
      }

      // Faint synaptic rungs between opposing strands
      ctx.lineWidth = 0.85;
      const rungEvery = isMobile ? 3 : 2;
      for (let i = 1; i < steps; i += rungEvery) {
        const a = strand0Pts[i];
        const b = strand1Pts[i];
        const clarity = Math.min(centerClarityFactor(a.sx), centerClarityFactor(b.sx));
        const depthAlpha = clampAlpha((a.depth + b.depth) * 0.5);
        ctx.strokeStyle = `rgba(139, 188, 235, ${0.18 * clarity * depthAlpha})`;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      // Smooth strand lines + glowing nodes
      [strand0Pts, strand1Pts].forEach((pts, sIdx) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          const clarity = centerClarityFactor((p0.sx + p1.sx) * 0.5);
          const depthA = clampAlpha(p0.depth);
          ctx.strokeStyle =
            sIdx === 0
              ? `rgba(165, 200, 240, ${0.34 * clarity * depthA})`
              : `rgba(139, 188, 235, ${0.28 * clarity * depthA})`;
          ctx.lineWidth = 1.25 * Math.min(1.2, p0.depth);
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }

        // Key glowing nodes along helix strands
        for (let i = 0; i < pts.length; i += 2) {
          const pt = pts[i];
          const clarity = centerClarityFactor(pt.sx);
          const depthA = clampAlpha(pt.depth);
          const nodeR = (1.6 + pt.depth * 0.9) * (i % 4 === 0 ? 1.25 : 1);

          ctx.fillStyle = `rgba(165, 200, 240, ${0.58 * clarity * depthA})`;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, nodeR, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // 4. Rising Luminous Data Packets gliding upward along helix strands
      for (const pkt of packets) {
        if (!prefersReducedMotion) {
          pkt.t = (pkt.t + dt * pkt.speed) % 1;
        }
        const tailSteps = 4;
        for (let k = tailSteps; k >= 0; k--) {
          const trailT = (pkt.t - k * 0.016 + 1) % 1;
          const pos3 = getHelixPoint(pkt.strand, trailT, twistPhase);
          const p = project(pos3, scaleX, scaleY, yawOffset, pitchOffset);
          const clarity = centerClarityFactor(p.sx);
          const falloff = (1 - k / (tailSteps + 1)) * clarity;

          if (k === 0) {
            const haloR = isMobile ? 8 : 11;
            const orbGlow = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, haloR);
            orbGlow.addColorStop(
              0,
              pkt.iceWhite
                ? `rgba(230, 242, 255, ${0.95 * falloff})`
                : `rgba(165, 200, 240, ${0.88 * falloff})`
            );
            orbGlow.addColorStop(0.45, `rgba(139, 188, 235, ${0.32 * falloff})`);
            orbGlow.addColorStop(1, "rgba(4, 11, 20, 0)");
            ctx.fillStyle = orbGlow;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, haloR, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = pkt.iceWhite
              ? `rgba(230, 242, 255, ${0.42 * falloff})`
              : `rgba(139, 188, 235, ${0.35 * falloff})`;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, 1.8 * (1 - k * 0.18), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 5. Drifting Depth-Sorted Bokeh Dust Particles
      for (const m of dust) {
        if (!prefersReducedMotion) {
          m.y -= dt * m.speedY;
          if (m.y < -2.2) m.y = 2.2;
        }
        const p = project(
          { x: m.x, y: m.y, z: m.z },
          scaleX,
          scaleY,
          yawOffset * 0.65,
          pitchOffset * 0.65
        );
        const clarity = centerClarityFactor(p.sx);
        const twinkle = 0.72 + 0.28 * Math.sin(elapsed * 2.1 + m.phase);
        const a = m.alpha * clarity * twinkle * clampAlpha(p.depth);

        ctx.fillStyle = `rgba(165, 200, 240, ${a})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, m.radius * p.depth, 0, Math.PI * 2);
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

function clampAlpha(depth: number): number {
  return Math.max(0.22, Math.min(1, (depth - 0.45) * 1.45));
}
