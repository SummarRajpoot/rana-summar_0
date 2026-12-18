"use client";

import { useEffect, useRef } from "react";
import { getGlowSprites, stampGlow } from "./glowSprite";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface FloatingIcosaSpec {
  bx: number;
  by: number;
  bz: number;
  scale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  floatPhase: number;
  ringTiltX: number;
  ringTiltY: number;
  ringSpeed: number;
}

interface PrismDust {
  x: number;
  y: number;
  z: number;
  speedY: number;
  radius: number;
  phase: number;
  alpha: number;
}

// Regular icosahedron vertices (normalized) & edge list
const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_ICOSA: Vec3[] = [
  { x: -1, y: PHI, z: 0 }, { x: 1, y: PHI, z: 0 }, { x: -1, y: -PHI, z: 0 }, { x: 1, y: -PHI, z: 0 },
  { x: 0, y: -1, z: PHI }, { x: 0, y: 1, z: PHI }, { x: 0, y: -1, z: -PHI }, { x: 0, y: 1, z: -PHI },
  { x: PHI, y: 0, z: -1 }, { x: PHI, y: 0, z: 1 }, { x: -PHI, y: 0, z: -1 }, { x: -PHI, y: 0, z: 1 },
];
const ICOSA_NORM = Math.hypot(1, PHI);
const ICOSA_VERTS: Vec3[] = RAW_ICOSA.map((v) => ({
  x: v.x / ICOSA_NORM,
  y: v.y / ICOSA_NORM,
  z: v.z / ICOSA_NORM,
}));

const ICOSA_EDGES: [number, number][] = [
  [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
  [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
  [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
  [9, 4], [4, 2], [2, 6], [6, 8], [8, 9],
  [4, 5], [5, 9], [9, 1], [1, 8], [8, 7],
  [7, 6], [6, 10], [10, 2], [2, 11], [11, 4],
];

/**
 * Lightweight 3D wireframe icosahedron constellation & orbital glass rings
 * flanking AboutSection with automatic IntersectionObserver pausing & zero hot gradient allocs.
 */
export function AuroraPrism3D({ className = "" }: { className?: string }) {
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

    let prisms: FloatingIcosaSpec[] = [];
    let dust: PrismDust[] = [];

    const buildScene = () => {
      prisms = [
        {
          bx: -2.65,
          by: -0.35,
          bz: 0.15,
          scale: isMobile ? 0.56 : 0.78,
          rotX: 0.4,
          rotY: 0.2,
          rotZ: 0.1,
          spinX: 0.16,
          spinY: 0.24,
          spinZ: 0.11,
          floatPhase: 0.2,
          ringTiltX: 0.85,
          ringTiltY: -0.4,
          ringSpeed: 0.32,
        },
        {
          bx: 2.68,
          by: 0.28,
          bz: -0.1,
          scale: isMobile ? 0.52 : 0.74,
          rotX: 0.9,
          rotY: 0.6,
          rotZ: 0.3,
          spinX: -0.14,
          spinY: -0.22,
          spinZ: 0.13,
          floatPhase: 2.4,
          ringTiltX: -0.78,
          ringTiltY: 0.46,
          ringSpeed: -0.28,
        },
      ];

      if (!isMobile) {
        prisms.push(
          {
            bx: -2.1,
            by: 1.05,
            bz: -0.85,
            scale: 0.42,
            rotX: 0.2,
            rotY: 0.8,
            rotZ: 0.4,
            spinX: 0.22,
            spinY: -0.18,
            spinZ: 0.16,
            floatPhase: 4.1,
            ringTiltX: 0.6,
            ringTiltY: 0.5,
            ringSpeed: 0.4,
          },
          {
            bx: 2.15,
            by: -1.02,
            bz: -0.75,
            scale: 0.44,
            rotX: 1.1,
            rotY: 0.3,
            rotZ: 0.7,
            spinX: -0.2,
            spinY: 0.22,
            spinZ: -0.14,
            floatPhase: 1.3,
            ringTiltX: -0.62,
            ringTiltY: -0.45,
            ringSpeed: -0.36,
          }
        );
      }

      const dustCount = isMobile ? 16 : 32;
      dust = Array.from({ length: dustCount }, (_, i) => ({
        x: (((i * 79) % 100) / 100 - 0.5) * 7.2,
        y: (((i * 47) % 100) / 100 - 0.5) * 3.8,
        z: (((i * 61) % 100) / 100 - 0.5) * 2.6,
        speedY: 0.06 + ((i * 11) % 8) * 0.012,
        radius: 1.1 + (i % 3) * 0.55,
        phase: i * 0.72,
        alpha: 0.22 + (i % 4) * 0.09,
      }));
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

      const fov = 5.8;
      const perspective = fov / (fov + fz + 2.4);
      return {
        sx: width * 0.5 + rx * scaleX * perspective,
        sy: height * 0.5 + ry * scaleY * perspective,
        depth: perspective,
      };
    };

    const flankClarity = (sx: number) => {
      if (isMobile) return 0.52;
      const distNorm = Math.abs(sx - width * 0.5) / (width * 0.5);
      return Math.min(1, 0.2 + distNorm * 0.92);
    };

    const renderFrame = (now: number, dt: number) => {
      if (!prefersReducedMotion) {
        elapsed += dt;
        mouseX += (targetMouseX - mouseX) * Math.min(1, dt * 4);
        mouseY += (targetMouseY - mouseY) * Math.min(1, dt * 4);
      }

      ctx.clearRect(0, 0, width, height);

      const scaleX = width * (isMobile ? 0.3 : 0.21);
      const scaleY = height * 0.32;
      const yawOffset = mouseX * 0.15;
      const pitchOffset = 0.08 + mouseY * 0.08;

      // 1. Soft Studio Cobalt Flank Washes
      const washR = width * (isMobile ? 0.5 : 0.32);
      stampGlow(ctx, sprites.cobalt, width * 0.11, height * 0.48, washR, 0.24);
      stampGlow(ctx, sprites.cobalt, width * 0.89, height * 0.52, washR, 0.24);

      // 2. Wireframe 3D Icosahedrons + Orbital Rings
      for (const p of prisms) {
        if (!prefersReducedMotion) {
          p.rotX += dt * p.spinX;
          p.rotY += dt * p.spinY;
          p.rotZ += dt * p.spinZ;
        }
        const floatY = prefersReducedMotion
          ? p.by
          : p.by + Math.sin(elapsed * 0.85 + p.floatPhase) * 0.12;

        const cx = Math.cos(p.rotX);
        const sx = Math.sin(p.rotX);
        const cy = Math.cos(p.rotY);
        const sy = Math.sin(p.rotY);
        const cz = Math.cos(p.rotZ);
        const sz = Math.sin(p.rotZ);

        const projectedVerts = ICOSA_VERTS.map((v) => {
          const vx = v.x * p.scale;
          const vy = v.y * p.scale;
          const vz = v.z * p.scale;

          const y1 = vy * cx - vz * sx;
          const z1 = vy * sx + vz * cx;
          const x2 = vx * cy + z1 * sy;
          const z2 = -vx * sy + z1 * cy;
          const x3 = x2 * cz - y1 * sz;
          const y3 = x2 * sz + y1 * cz;

          return project(
            { x: x3 + p.bx, y: y3 + floatY, z: z2 + p.bz },
            scaleX,
            scaleY,
            yawOffset,
            pitchOffset
          );
        });

        const centerProj = project(
          { x: p.bx, y: floatY, z: p.bz },
          scaleX,
          scaleY,
          yawOffset,
          pitchOffset
        );
        const clarity = flankClarity(centerProj.sx);
        const depthA = Math.max(0.25, Math.min(1, (centerProj.depth - 0.35) * 1.15));

        // Internal luminous core
        stampGlow(ctx, sprites.cobalt, centerProj.sx, centerProj.sy, p.scale * scaleX * 0.72, 0.25 * clarity * depthA);

        // Orbital ellipse ring around each prism
        const ringRadius = p.scale * 1.48;
        const segs = isMobile ? 28 : 42;
        const cosRTx = Math.cos(p.ringTiltX);
        const sinRTx = Math.sin(p.ringTiltX);
        const cosRTy = Math.cos(p.ringTiltY);
        const sinRTy = Math.sin(p.ringTiltY);

        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const theta = (s / segs) * Math.PI * 2;
          const lx = Math.cos(theta) * ringRadius;
          const lz = Math.sin(theta) * ringRadius;
          const y1 = -lz * sinRTx;
          const z1 = lz * cosRTx;
          const x2 = lx * cosRTy + z1 * sinRTy;
          const z2 = -lx * sinRTy + z1 * cosRTy;
          const rp = project(
            { x: x2 + p.bx, y: y1 + floatY, z: z2 + p.bz },
            scaleX,
            scaleY,
            yawOffset,
            pitchOffset
          );
          if (s === 0) ctx.moveTo(rp.sx, rp.sy);
          else ctx.lineTo(rp.sx, rp.sy);
        }
        ctx.strokeStyle = `rgba(165, 200, 240, ${0.18 * clarity * depthA})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();

        // Orbital comet photon
        const orbTheta = elapsed * p.ringSpeed + p.floatPhase;
        const olx = Math.cos(orbTheta) * ringRadius;
        const olz = Math.sin(orbTheta) * ringRadius;
        const oy1 = -olz * sinRTx;
        const oz1 = olz * cosRTx;
        const ox2 = olx * cosRTy + oz1 * sinRTy;
        const oz2 = -olx * sinRTy + oz1 * cosRTy;
        const op = project(
          { x: ox2 + p.bx, y: oy1 + floatY, z: oz2 + p.bz },
          scaleX,
          scaleY,
          yawOffset,
          pitchOffset
        );
        stampGlow(ctx, sprites.iceWhite, op.sx, op.sy, isMobile ? 6.5 : 8.5, 0.9 * clarity);

        // Icosahedron edges
        ctx.strokeStyle = `rgba(165, 200, 240, ${0.32 * clarity * depthA})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        for (const [a, b] of ICOSA_EDGES) {
          ctx.moveTo(projectedVerts[a].sx, projectedVerts[a].sy);
          ctx.lineTo(projectedVerts[b].sx, projectedVerts[b].sy);
        }
        ctx.stroke();

        // Vertex sparkles
        ctx.fillStyle = `rgba(230, 242, 255, ${0.62 * clarity * depthA})`;
        for (let i = 0; i < projectedVerts.length; i += 2) {
          const v = projectedVerts[i];
          ctx.beginPath();
          ctx.arc(v.sx, v.sy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Drifting Glacial Dust Motes
      for (const m of dust) {
        if (!prefersReducedMotion) {
          m.y -= dt * m.speedY;
          if (m.y < -2.1) m.y = 2.1;
        }
        const p = project({ x: m.x, y: m.y, z: m.z }, scaleX, scaleY, yawOffset * 0.6, pitchOffset * 0.6);
        const clarity = flankClarity(p.sx);
        const twinkle = prefersReducedMotion ? 1 : 0.72 + Math.sin(now * 0.002 + m.phase) * 0.28;
        ctx.fillStyle = `rgba(165, 200, 240, ${(m.alpha * clarity * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, m.radius, 0, Math.PI * 2);
        ctx.fill();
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
      { threshold: 0.05 }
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
            "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
        }}
      />
    </div>
  );
}
