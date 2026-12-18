"use client";

import { useEffect, useRef } from "react";
import { getGlowSprites, stampGlow } from "./glowSprite";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface LatticeCube {
  bx: number;
  by: number;
  bz: number;
  size: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  floatPhase: number;
  hasInnerCore: boolean;
}

interface DataRail {
  p0: Vec3;
  p1: Vec3;
  t: number;
  speed: number;
  iceWhite: boolean;
}

const CUBE_VERTS: Vec3[] = [
  { x: -1, y: -1, z: -1 },
  { x: 1, y: -1, z: -1 },
  { x: 1, y: 1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 },
];

const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

/**
 * 3D isometric tesseract / wireframe cube lattice with traveling telemetry packets
 * framing the Featured Projects column without obstructing center cards.
 */
export function QuantumLattice3D({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const sprites = getGlowSprites();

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

    let cubes: LatticeCube[] = [];
    let rails: DataRail[] = [];

    const buildScene = () => {
      cubes = [
        {
          bx: -2.85,
          by: -1.45,
          bz: 0.1,
          size: isMobile ? 0.36 : 0.48,
          rotX: 0.5,
          rotY: 0.6,
          rotZ: 0.1,
          spinX: 0.14,
          spinY: 0.2,
          spinZ: 0.08,
          floatPhase: 0,
          hasInnerCore: true,
        },
        {
          bx: 2.85,
          by: -1.1,
          bz: -0.2,
          size: isMobile ? 0.34 : 0.44,
          rotX: 0.2,
          rotY: 0.9,
          rotZ: 0.4,
          spinX: -0.12,
          spinY: -0.18,
          spinZ: 0.1,
          floatPhase: 1.5,
          hasInnerCore: true,
        },
        {
          bx: -2.75,
          by: 0.65,
          bz: -0.45,
          size: isMobile ? 0.32 : 0.45,
          rotX: 0.8,
          rotY: 0.3,
          rotZ: 0.5,
          spinX: 0.15,
          spinY: -0.16,
          spinZ: -0.09,
          floatPhase: 3.1,
          hasInnerCore: !isMobile,
        },
        {
          bx: 2.75,
          by: 1.25,
          bz: 0.15,
          size: isMobile ? 0.34 : 0.46,
          rotX: 0.4,
          rotY: 1.1,
          rotZ: 0.2,
          spinX: -0.16,
          spinY: 0.19,
          spinZ: 0.08,
          floatPhase: 4.4,
          hasInnerCore: true,
        },
      ];

      if (!isMobile) {
        cubes.push(
          {
            bx: -2.9,
            by: 2.35,
            bz: 0.05,
            size: 0.4,
            rotX: 0.3,
            rotY: 0.7,
            rotZ: 0.2,
            spinX: 0.13,
            spinY: 0.17,
            spinZ: -0.1,
            floatPhase: 2.2,
            hasInnerCore: true,
          },
          {
            bx: 2.9,
            by: -2.3,
            bz: -0.35,
            size: 0.38,
            rotX: 0.9,
            rotY: 0.4,
            rotZ: 0.6,
            spinX: -0.14,
            spinY: 0.15,
            spinZ: 0.11,
            floatPhase: 5.0,
            hasInnerCore: false,
          }
        );
      }

      rails = [
        { p0: { x: -3.1, y: -2.6, z: -0.4 }, p1: { x: -2.7, y: 2.6, z: 0.2 }, t: 0.1, speed: 0.18, iceWhite: true },
        { p0: { x: 3.1, y: 2.6, z: -0.3 }, p1: { x: 2.7, y: -2.6, z: 0.2 }, t: 0.45, speed: 0.16, iceWhite: false },
        { p0: { x: -2.85, y: -1.45, z: 0.1 }, p1: { x: -2.75, y: 0.65, z: -0.45 }, t: 0.7, speed: 0.24, iceWhite: true },
        { p0: { x: 2.85, y: -1.1, z: -0.2 }, p1: { x: 2.75, y: 1.25, z: 0.15 }, t: 0.25, speed: 0.22, iceWhite: true },
      ];
    };

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      isMobile = width < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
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

      const fov = 6.2;
      const perspective = fov / (fov + fz + 2.5);
      return {
        sx: width * 0.5 + rx * scaleX * perspective,
        sy: height * 0.5 + ry * scaleY * perspective,
        depth: perspective,
      };
    };

    const flankClarity = (sx: number) => {
      if (isMobile) return 0.4;
      const distNorm = Math.abs(sx - width * 0.5) / (width * 0.5);
      return Math.min(1, 0.08 + distNorm * 0.96);
    };

    const drawWireCube = (
      c: LatticeCube,
      scaleFactor: number,
      floatY: number,
      scaleX: number,
      scaleY: number,
      yawOffset: number,
      pitchOffset: number,
      alphaMult: number
    ) => {
      const cx = Math.cos(c.rotX);
      const sx = Math.sin(c.rotX);
      const cy = Math.cos(c.rotY);
      const sy = Math.sin(c.rotY);
      const cz = Math.cos(c.rotZ);
      const sz = Math.sin(c.rotZ);

      const verts = CUBE_VERTS.map((v) => {
        const vx = v.x * c.size * scaleFactor;
        const vy = v.y * c.size * scaleFactor;
        const vz = v.z * c.size * scaleFactor;

        const y1 = vy * cx - vz * sx;
        const z1 = vy * sx + vz * cx;
        const x2 = vx * cy + z1 * sy;
        const z2 = -vx * sy + z1 * cy;
        const x3 = x2 * cz - y1 * sz;
        const y3 = x2 * sz + y1 * cz;

        return project(
          { x: x3 + c.bx, y: y3 + floatY, z: z2 + c.bz },
          scaleX,
          scaleY,
          yawOffset,
          pitchOffset
        );
      });

      const center = project({ x: c.bx, y: floatY, z: c.bz }, scaleX, scaleY, yawOffset, pitchOffset);
      const clarity = flankClarity(center.sx);

      ctx.strokeStyle = `rgba(165, 200, 240, ${(0.32 * clarity * alphaMult).toFixed(3)})`;
      ctx.lineWidth = scaleFactor < 0.8 ? 0.75 : 1.0;
      ctx.beginPath();
      for (const [a, b] of CUBE_EDGES) {
        ctx.moveTo(verts[a].sx, verts[a].sy);
        ctx.lineTo(verts[b].sx, verts[b].sy);
      }
      ctx.stroke();

      return { center, clarity, verts };
    };

    const renderFrame = (_now: number, dt: number) => {
      if (!prefersReducedMotion) {
        elapsed += dt;
        mouseX += (targetMouseX - mouseX) * Math.min(1, dt * 4);
        mouseY += (targetMouseY - mouseY) * Math.min(1, dt * 4);
      }

      ctx.clearRect(0, 0, width, height);

      const scaleX = width * (isMobile ? 0.3 : 0.21);
      const scaleY = height * 0.22;
      const yawOffset = mouseX * 0.14;
      const pitchOffset = 0.08 + mouseY * 0.08;

      // Soft side cobalt ambient washes
      const haloR = width * (isMobile ? 0.48 : 0.3);
      stampGlow(ctx, sprites.cobalt, width * 0.08, height * 0.3, haloR, 0.24);
      stampGlow(ctx, sprites.cobalt, width * 0.92, height * 0.7, haloR, 0.24);

      // Vertical telemetry rails + traveling packets
      for (const rail of rails) {
        if (!prefersReducedMotion) {
          rail.t = (rail.t + dt * rail.speed) % 1;
        }
        const pA = project(rail.p0, scaleX, scaleY, yawOffset, pitchOffset);
        const pB = project(rail.p1, scaleX, scaleY, yawOffset, pitchOffset);
        const clarity = Math.min(flankClarity(pA.sx), flankClarity(pB.sx));

        ctx.strokeStyle = `rgba(139, 188, 235, ${(0.14 * clarity).toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(pA.sx, pA.sy);
        ctx.lineTo(pB.sx, pB.sy);
        ctx.stroke();

        const px = pA.sx + (pB.sx - pA.sx) * rail.t;
        const py = pA.sy + (pB.sy - pA.sy) * rail.t;
        stampGlow(
          ctx,
          rail.iceWhite ? sprites.iceWhite : sprites.iceBlue,
          px,
          py,
          isMobile ? 6.5 : 9,
          0.9 * clarity
        );
      }

      // Rotating 3D wireframe tesseract cubes
      for (const c of cubes) {
        if (!prefersReducedMotion) {
          c.rotX += dt * c.spinX;
          c.rotY += dt * c.spinY;
          c.rotZ += dt * c.spinZ;
        }
        const floatY = prefersReducedMotion
          ? c.by
          : c.by + Math.sin(elapsed * 0.8 + c.floatPhase) * 0.1;

        const outer = drawWireCube(c, 1, floatY, scaleX, scaleY, yawOffset, pitchOffset, 1);
        stampGlow(ctx, sprites.cobalt, outer.center.sx, outer.center.sy, c.size * scaleX * 0.9, 0.22 * outer.clarity);

        if (c.hasInnerCore) {
          drawWireCube(c, 0.52, floatY, scaleX, scaleY, yawOffset, pitchOffset, 0.85);
          // Diagonal tesseract connectors on 4 corners
          ctx.strokeStyle = `rgba(165, 200, 240, ${(0.14 * outer.clarity).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            ctx.moveTo(outer.center.sx, outer.center.sy);
            ctx.lineTo(outer.verts[i].sx, outer.verts[i].sy);
          }
          ctx.stroke();
        }
      }
    };

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastTime < 28) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      renderFrame(now, dt);
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        renderFrame(performance.now(), 0);
        return;
      }
      if (!rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    updateSize();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.03 }
    );
    observer.observe(container);

    const handlePointerMove = (e: MouseEvent) => {
      if (prefersReducedMotion || isMobile) return;
      targetMouseX = Math.max(-1, Math.min(1, (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2));
      targetMouseY = Math.max(-1, Math.min(1, (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2));
    };

    const handleVisibility = () => {
      if (document.hidden) stopLoop();
      else if (isVisible) startLoop();
    };

    window.addEventListener("resize", updateSize, { passive: true });
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    startLoop();

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener("resize", updateSize);
      window.removeEventListener("mousemove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-90"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)",
        }}
      />
    </div>
  );
}
