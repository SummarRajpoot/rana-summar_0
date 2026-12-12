"use client";

import { useEffect, useRef } from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface HexLayer {
  radius: number;
  sides: number;
  tiltX: number;
  tiltY: number;
  rotZ: number;
  spinZ: number;
  phase: number;
}

interface VaultShieldSpec {
  cx: number;
  cy: number;
  cz: number;
  layers: HexLayer[];
}

interface CrystalShard {
  bx: number;
  by: number;
  bz: number;
  scale: number;
  rotX: number;
  rotY: number;
  spinX: number;
  spinY: number;
  floatPhase: number;
}

interface SparkMote {
  x: number;
  y: number;
  z: number;
  speedY: number;
  size: number;
  phase: number;
}

const DIAMOND_VERTS: Vec3[] = [
  { x: 0, y: 1.35, z: 0 },
  { x: 0, y: -1.35, z: 0 },
  { x: 0.78, y: 0, z: 0 },
  { x: -0.78, y: 0, z: 0 },
  { x: 0, y: 0, z: 0.78 },
  { x: 0, y: 0, z: -0.78 },
];

const DIAMOND_EDGES: [number, number][] = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
];

/**
 * Pure GPU-friendly 3D-projected Canvas visual for CertificatesSection.
 * Renders twin counter-rotating hexagonal vault shields, a volumetric horizontal
 * verification laser scan sweep, tumbling wireframe crystal shards, and depth sparks.
 */
export function CredentialVault3D({ className = "" }: { className?: string }) {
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

    let shields: VaultShieldSpec[] = [];
    let shards: CrystalShard[] = [];
    let sparks: SparkMote[] = [];

    const buildScene = () => {
      const wingX = isMobile ? 1.45 : 2.75;
      shields = [
        {
          cx: -wingX,
          cy: -0.18,
          cz: -0.25,
          layers: [
            { radius: 1.42, sides: 6, tiltX: 0.34, tiltY: 0.42, rotZ: 0.1, spinZ: 0.16, phase: 0 },
            { radius: 1.06, sides: 6, tiltX: 0.34, tiltY: 0.42, rotZ: 0.52, spinZ: -0.24, phase: 1.2 },
            { radius: 0.68, sides: 4, tiltX: 0.34, tiltY: 0.42, rotZ: 0.25, spinZ: 0.32, phase: 2.1 },
          ],
        },
        {
          cx: wingX,
          cy: 0.18,
          cz: -0.25,
          layers: [
            { radius: 1.42, sides: 6, tiltX: -0.32, tiltY: -0.44, rotZ: -0.15, spinZ: -0.16, phase: 0.8 },
            { radius: 1.06, sides: 6, tiltX: -0.32, tiltY: -0.44, rotZ: 0.38, spinZ: 0.24, phase: 1.9 },
            { radius: 0.68, sides: 4, tiltX: -0.32, tiltY: -0.44, rotZ: 0.1, spinZ: -0.32, phase: 2.7 },
          ],
        },
      ];

      const shardPositions: [number, number, number, number][] = [
        [-3.2, -1.25, 0.2, 0.19],
        [3.25, 1.2, 0.15, 0.2],
        [-2.25, 1.35, -0.5, 0.17],
        [2.3, -1.35, -0.45, 0.18],
        [-3.55, 0.4, -0.85, 0.16],
        [3.6, -0.38, -0.8, 0.16],
        [-1.75, -1.55, -0.95, 0.14],
        [1.8, 1.5, -0.9, 0.15],
        [-2.8, 0.85, 0.3, 0.15],
        [2.85, -0.82, 0.25, 0.15],
      ];
      const shardCount = isMobile ? 5 : 10;
      shards = shardPositions.slice(0, shardCount).map(([bx, by, bz, sc], i) => ({
        bx: isMobile ? bx * 0.56 : bx,
        by,
        bz,
        scale: sc,
        rotX: i * 0.6,
        rotY: i * 1.1,
        spinX: (i % 2 === 0 ? 1 : -1) * (0.24 + (i % 3) * 0.08),
        spinY: (i % 3 === 0 ? 1 : -1) * (0.28 + (i % 4) * 0.06),
        floatPhase: i * 0.9,
      }));

      const sparkCount = isMobile ? 18 : 36;
      sparks = Array.from({ length: sparkCount }, (_, i) => ({
        x: (((i * 71) % 100) / 100 - 0.5) * 7.4,
        y: (((i * 47) % 100) / 100 - 0.5) * 3.8,
        z: (((i * 59) % 100) / 100 - 0.5) * 3.0,
        speedY: 0.08 + (i % 6) * 0.014,
        size: 1.1 + (i % 4) * 0.45,
        phase: i * 0.7,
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

      const fov = 6.0;
      const perspective = fov / Math.max(1.2, fov + fz + 2.2);
      return {
        sx: width * 0.5 + rx * scaleX * perspective,
        sy: height * 0.5 + ry * scaleY * perspective,
        depth: perspective,
      };
    };

    const wingClarity = (sx: number) => {
      if (isMobile) return 0.58;
      const dist = Math.abs(sx - width * 0.5) / Math.max(width * 0.5, 1);
      return 0.28 + 0.94 * Math.min(1, dist * 1.45);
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

      const scaleX = width * (isMobile ? 0.3 : 0.21);
      const scaleY = height * 0.26;
      const yawOffset = mouseX * 0.14;
      const pitchOffset = 0.06 + mouseY * 0.08;

      // Normalized vertical scan position sweeping smoothly top -> bottom every ~6.5s
      const scanProgress = prefersReducedMotion ? 0.35 : (elapsed * 0.155) % 1;
      const scanScreenY = height * (0.08 + scanProgress * 0.84);

      // 1. Studio Cobalt Vault Wing Halos
      const leftHalo = ctx.createRadialGradient(
        width * 0.12,
        height * 0.45,
        12,
        width * 0.12,
        height * 0.45,
        width * (isMobile ? 0.52 : 0.35)
      );
      leftHalo.addColorStop(0, "rgba(30, 75, 133, 0.24)");
      leftHalo.addColorStop(0.55, "rgba(23, 62, 115, 0.09)");
      leftHalo.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = leftHalo;
      ctx.fillRect(0, 0, width, height);

      const rightHalo = ctx.createRadialGradient(
        width * 0.88,
        height * 0.52,
        12,
        width * 0.88,
        height * 0.52,
        width * (isMobile ? 0.52 : 0.35)
      );
      rightHalo.addColorStop(0, "rgba(30, 75, 133, 0.24)");
      rightHalo.addColorStop(0.55, "rgba(23, 62, 115, 0.09)");
      rightHalo.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = rightHalo;
      ctx.fillRect(0, 0, width, height);

      // 2. Twin 3D Rotating Hexagonal Vault Shields
      for (const shield of shields) {
        const layersToDraw = isMobile ? shield.layers.slice(0, 2) : shield.layers;
        for (const layer of layersToDraw) {
          if (!prefersReducedMotion) {
            layer.rotZ += dt * layer.spinZ;
          }

          const pts: ReturnType<typeof project>[] = [];
          const cosTX = Math.cos(layer.tiltX);
          const sinTX = Math.sin(layer.tiltX);
          const cosTY = Math.cos(layer.tiltY);
          const sinTY = Math.sin(layer.tiltY);

          for (let s = 0; s < layer.sides; s++) {
            const theta = (s / layer.sides) * Math.PI * 2 + layer.rotZ;
            const lx = Math.cos(theta) * layer.radius;
            const ly = Math.sin(theta) * layer.radius;

            // Tilt around X then Y
            const y1 = ly * cosTX;
            const z1 = ly * sinTX;
            const x2 = lx * cosTY + z1 * sinTY;
            const z2 = -lx * sinTY + z1 * cosTY;

            pts.push(
              project(
                { x: x2 + shield.cx, y: y1 + shield.cy, z: z2 + shield.cz },
                scaleX,
                scaleY,
                yawOffset,
                pitchOffset
              )
            );
          }

          // Polygon edges
          for (let s = 0; s < pts.length; s++) {
            const a = pts[s];
            const b = pts[(s + 1) % pts.length];
            const midY = (a.sy + b.sy) * 0.5;
            const scanDist = Math.abs(midY - scanScreenY);
            const scanBoost = Math.max(0, 1 - scanDist / 110);
            const clarity = wingClarity((a.sx + b.sx) * 0.5);
            const depthA = clampAlpha((a.depth + b.depth) * 0.5);

            ctx.strokeStyle =
              scanBoost > 0.3
                ? `rgba(230, 242, 255, ${(0.24 + scanBoost * 0.42) * clarity * depthA})`
                : `rgba(165, 200, 240, ${0.26 * clarity * depthA})`;
            ctx.lineWidth = 0.95 + scanBoost * 0.65;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }

          // Glowing vertex nodes (highlighted dynamically as laser sweeps past)
          for (const pt of pts) {
            const scanDist = Math.abs(pt.sy - scanScreenY);
            const scanBoost = Math.max(0, 1 - scanDist / 95);
            const clarity = wingClarity(pt.sx);
            const depthA = clampAlpha(pt.depth);
            const nodeR = (1.7 + scanBoost * 1.4) * pt.depth;

            if (scanBoost > 0.15) {
              const haloR = 7 + scanBoost * 6;
              const nodeGlow = ctx.createRadialGradient(
                pt.sx,
                pt.sy,
                0,
                pt.sx,
                pt.sy,
                haloR
              );
              nodeGlow.addColorStop(
                0,
                `rgba(230, 242, 255, ${(0.7 + scanBoost * 0.3) * clarity})`
              );
              nodeGlow.addColorStop(1, "rgba(4, 11, 20, 0)");
              ctx.fillStyle = nodeGlow;
              ctx.beginPath();
              ctx.arc(pt.sx, pt.sy, haloR, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.fillStyle = `rgba(203, 226, 252, ${(0.52 + scanBoost * 0.45) * clarity * depthA})`;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, nodeR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 3. Floating 3D Translucent Crystal Shards
      for (const shard of shards) {
        if (!prefersReducedMotion) {
          shard.rotX += dt * shard.spinX;
          shard.rotY += dt * shard.spinY;
        }
        const floatY = prefersReducedMotion
          ? shard.by
          : shard.by + Math.sin(elapsed * 0.95 + shard.floatPhase) * 0.1;

        const cx = Math.cos(shard.rotX);
        const sx = Math.sin(shard.rotX);
        const cy = Math.cos(shard.rotY);
        const sy = Math.sin(shard.rotY);

        const verts = DIAMOND_VERTS.map((v) => {
          const vx = v.x * shard.scale;
          const vy = v.y * shard.scale;
          const vz = v.z * shard.scale;
          const y1 = vy * cx - vz * sx;
          const z1 = vy * sx + vz * cx;
          const x2 = vx * cy + z1 * sy;
          const z2 = -vx * sy + z1 * cy;
          return project(
            { x: x2 + shard.bx, y: y1 + floatY, z: z2 + shard.bz },
            scaleX,
            scaleY,
            yawOffset,
            pitchOffset
          );
        });

        const centerP = project(
          { x: shard.bx, y: floatY, z: shard.bz },
          scaleX,
          scaleY,
          yawOffset,
          pitchOffset
        );
        const scanDist = Math.abs(centerP.sy - scanScreenY);
        const scanBoost = Math.max(0, 1 - scanDist / 100);
        const clarity = wingClarity(centerP.sx);
        const depthA = clampAlpha(centerP.depth);

        ctx.strokeStyle = `rgba(165, 200, 240, ${(0.28 + scanBoost * 0.35) * clarity * depthA})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        for (const [a, b] of DIAMOND_EDGES) {
          ctx.moveTo(verts[a].sx, verts[a].sy);
          ctx.lineTo(verts[b].sx, verts[b].sy);
        }
        ctx.stroke();
      }

      // 4. Drifting Data Sparks
      for (const sp of sparks) {
        if (!prefersReducedMotion) {
          sp.y -= dt * sp.speedY;
          if (sp.y < -1.9) sp.y = 1.9;
        }
        const p = project(
          { x: sp.x, y: sp.y, z: sp.z },
          scaleX,
          scaleY,
          yawOffset * 0.6,
          pitchOffset * 0.6
        );
        const scanBoost = Math.max(0, 1 - Math.abs(p.sy - scanScreenY) / 90);
        const clarity = wingClarity(p.sx);
        const twinkle = 0.72 + 0.28 * Math.sin(elapsed * 2.4 + sp.phase);
        ctx.fillStyle = `rgba(203, 226, 252, ${(0.26 + scanBoost * 0.45) * clarity * twinkle * clampAlpha(p.depth)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, sp.size * p.depth, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Volumetric Verification Laser Scan Beam (sweeping top -> bottom)
      const beamAlpha = Math.sin(scanProgress * Math.PI);
      if (beamAlpha > 0.02) {
        const trailH = 88;
        const trailGrad = ctx.createLinearGradient(
          0,
          scanScreenY - trailH,
          0,
          scanScreenY + 12
        );
        trailGrad.addColorStop(0, "rgba(4, 11, 20, 0)");
        trailGrad.addColorStop(0.7, `rgba(139, 188, 235, ${0.06 * beamAlpha})`);
        trailGrad.addColorStop(0.95, `rgba(165, 200, 240, ${0.18 * beamAlpha})`);
        trailGrad.addColorStop(1, "rgba(4, 11, 20, 0)");
        ctx.fillStyle = trailGrad;
        ctx.fillRect(0, scanScreenY - trailH, width, trailH + 12);

        const lineGrad = ctx.createLinearGradient(0, 0, width, 0);
        lineGrad.addColorStop(0, "rgba(165, 200, 240, 0)");
        lineGrad.addColorStop(0.18, `rgba(165, 200, 240, ${0.26 * beamAlpha})`);
        lineGrad.addColorStop(0.5, `rgba(230, 242, 255, ${0.09 * beamAlpha})`);
        lineGrad.addColorStop(0.82, `rgba(165, 200, 240, ${0.26 * beamAlpha})`);
        lineGrad.addColorStop(1, "rgba(165, 200, 240, 0)");
        ctx.fillStyle = lineGrad;
        ctx.fillRect(0, scanScreenY - 0.75, width, 1.5);
      }

      // Subtle Center Readability Attenuation Vignette
      const centerSoft = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        width * 0.08,
        width * 0.5,
        height * 0.5,
        width * 0.42
      );
      centerSoft.addColorStop(0, "rgba(4, 11, 20, 0.36)");
      centerSoft.addColorStop(0.7, "rgba(4, 11, 20, 0.14)");
      centerSoft.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = centerSoft;
      ctx.fillRect(0, 0, width, height);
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
  return Math.max(0.24, Math.min(1, (depth - 0.45) * 1.45));
}
