"use client";

import { useEffect, useRef } from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface OrbitalRingSpec {
  rx: number;
  ry: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  centerX: number;
  centerY: number;
  speed: number;
  cometOffset: number;
  dashed: boolean;
}

interface PrismSpec {
  bx: number;
  by: number;
  bz: number;
  scale: number;
  elongateY: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  floatPhase: number;
}

interface BridgeArc {
  p0: Vec3;
  p1: Vec3;
  p2: Vec3;
  sparkT: number;
  sparkSpeed: number;
  iceWhite: boolean;
}

interface OrbitDust {
  x: number;
  y: number;
  z: number;
  radius: number;
  phase: number;
  alpha: number;
}

const OCTA_VERTS: Vec3[] = [
  { x: 0, y: 1, z: 0 },
  { x: 0, y: -1, z: 0 },
  { x: 1, y: 0, z: 0 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: 0, y: 0, z: -1 },
];

const OCTA_EDGES: [number, number][] = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
];

/**
 * Pure GPU-friendly 3D-projected Canvas visual for ExperienceSection.
 * Renders counter-rotating telemetry gyroscope rings with orbital comet pulses,
 * tumbling crystalline wireframe polyhedra, curved synaptic bridges, and cobalt halos.
 */
export function VelocityOrbit3D({ className = "" }: { className?: string }) {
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

    const rings: OrbitalRingSpec[] = [
      { rx: 2.85, ry: 1.08, tiltX: 0.44, tiltY: 0.25, tiltZ: -0.22, centerX: 0, centerY: 0, speed: 0.22, cometOffset: 0.4, dashed: false },
      { rx: 3.35, ry: 1.32, tiltX: -0.38, tiltY: -0.32, tiltZ: 0.28, centerX: 0, centerY: 0.05, speed: -0.17, cometOffset: 2.3, dashed: true },
      { rx: 1.65, ry: 0.68, tiltX: 0.56, tiltY: -0.18, tiltZ: 0.34, centerX: -2.05, centerY: -0.35, speed: 0.29, cometOffset: 4.1, dashed: false },
      { rx: 1.72, ry: 0.72, tiltX: -0.5, tiltY: 0.22, tiltZ: -0.3, centerX: 2.05, centerY: 0.35, speed: -0.25, cometOffset: 1.2, dashed: false },
    ];

    let prisms: PrismSpec[] = [];
    let bridges: BridgeArc[] = [];
    let dust: OrbitDust[] = [];

    const buildSceneData = () => {
      const prismCount = isMobile ? 4 : 8;
      const basePositions: [number, number, number, number][] = [
        [-2.85, -0.95, 0.2, 0.22],
        [2.9, 0.9, 0.15, 0.24],
        [-2.55, 0.95, -0.55, 0.19],
        [2.6, -1.0, -0.45, 0.2],
        [-3.35, 0.05, -0.8, 0.17],
        [3.4, -0.08, -0.75, 0.18],
        [-1.95, -1.25, -1.1, 0.16],
        [1.95, 1.22, -1.05, 0.16],
      ];

      prisms = basePositions.slice(0, prismCount).map(([bx, by, bz, sc], i) => ({
        bx: isMobile ? bx * 0.55 : bx,
        by,
        bz,
        scale: sc,
        elongateY: i % 2 === 0 ? 1.45 : 1.05,
        rotX: i * 0.7,
        rotY: i * 1.1,
        rotZ: i * 0.5,
        spinX: (i % 2 === 0 ? 1 : -1) * (0.22 + (i % 3) * 0.08),
        spinY: (i % 3 === 0 ? 1 : -1) * (0.28 + (i % 4) * 0.06),
        spinZ: (i % 2 === 0 ? -1 : 1) * 0.14,
        floatPhase: i * 1.1,
      }));

      const bridgeSpecs: [Vec3, Vec3, Vec3, number, boolean][] = [
        [{ x: -3.6, y: -1.1, z: -0.9 }, { x: 0, y: 1.45, z: -1.4 }, { x: 3.6, y: -0.85, z: -0.8 }, 0.18, true],
        [{ x: -3.5, y: 0.95, z: -1.1 }, { x: 0.2, y: -1.35, z: -1.6 }, { x: 3.55, y: 1.1, z: -0.9 }, 0.15, false],
        [{ x: -3.2, y: -0.25, z: -1.5 }, { x: -0.4, y: 0.85, z: -0.2 }, { x: 3.25, y: 0.3, z: -1.4 }, 0.21, true],
        [{ x: -2.9, y: 1.3, z: -0.7 }, { x: 0.1, y: 0.15, z: -1.9 }, { x: 2.95, y: -1.25, z: -0.6 }, 0.14, false],
      ];
      bridges = bridgeSpecs.slice(0, isMobile ? 2 : 4).map(([p0, p1, p2, speed, ice], i) => ({
        p0,
        p1,
        p2,
        sparkT: (i * 0.27) % 1,
        sparkSpeed: speed,
        iceWhite: ice,
      }));

      const dustCount = isMobile ? 16 : 30;
      dust = Array.from({ length: dustCount }, (_, i) => ({
        x: (((i * 67) % 100) / 100 - 0.5) * 7.2,
        y: (((i * 43) % 100) / 100 - 0.5) * 3.6,
        z: (((i * 53) % 100) / 100 - 0.5) * 3.0,
        radius: 1.1 + (i % 4) * 0.55,
        phase: i * 0.8,
        alpha: 0.2 + (i % 5) * 0.07,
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

      const fov = 6.0;
      const perspective = fov / Math.max(1.2, fov + fz + 2.2);
      return {
        sx: width * 0.5 + rx * scaleX * perspective,
        sy: height * 0.5 + ry * scaleY * perspective,
        depth: perspective,
      };
    };

    const flankClarityFactor = (sx: number) => {
      if (isMobile) return 0.55;
      const dist = Math.abs(sx - width * 0.5) / Math.max(width * 0.5, 1);
      return 0.36 + 0.86 * Math.min(1, dist * 1.4);
    };

    const ringPoint3D = (ring: OrbitalRingSpec, theta: number): Vec3 => {
      const lx = Math.cos(theta) * ring.rx;
      const lz = Math.sin(theta) * ring.ry;

      // Rotate X -> Y -> Z cleanly
      const y1 = -lz * Math.sin(ring.tiltX);
      const z1 = lz * Math.cos(ring.tiltX);

      const x2 = lx * Math.cos(ring.tiltY) + z1 * Math.sin(ring.tiltY);
      const z2 = -lx * Math.sin(ring.tiltY) + z1 * Math.cos(ring.tiltY);

      const x3 = x2 * Math.cos(ring.tiltZ) - y1 * Math.sin(ring.tiltZ);
      const y3 = x2 * Math.sin(ring.tiltZ) + y1 * Math.cos(ring.tiltZ);

      return {
        x: x3 + ring.centerX,
        y: y3 + ring.centerY,
        z: z2,
      };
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

      const scaleX = width * (isMobile ? 0.32 : 0.21);
      const scaleY = height * 0.26;
      const yawOffset = mouseX * 0.14;
      const pitchOffset = 0.08 + mouseY * 0.08;

      // 1. Soft Studio Cobalt Volumetric Wing Washes
      const wingLeft = ctx.createRadialGradient(
        width * 0.1,
        height * 0.45,
        12,
        width * 0.1,
        height * 0.45,
        width * (isMobile ? 0.55 : 0.34)
      );
      wingLeft.addColorStop(0, "rgba(30, 75, 133, 0.22)");
      wingLeft.addColorStop(0.55, "rgba(23, 62, 115, 0.09)");
      wingLeft.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = wingLeft;
      ctx.fillRect(0, 0, width, height);

      const wingRight = ctx.createRadialGradient(
        width * 0.9,
        height * 0.52,
        12,
        width * 0.9,
        height * 0.52,
        width * (isMobile ? 0.55 : 0.34)
      );
      wingRight.addColorStop(0, "rgba(30, 75, 133, 0.22)");
      wingRight.addColorStop(0.55, "rgba(23, 62, 115, 0.09)");
      wingRight.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = wingRight;
      ctx.fillRect(0, 0, width, height);

      // 2. Curved Synaptic Energy Bridges & Traveling Sparks
      for (const br of bridges) {
        if (!prefersReducedMotion) {
          br.sparkT = (br.sparkT + dt * br.sparkSpeed) % 1;
        }
        const arcSteps = isMobile ? 22 : 34;
        for (let i = 0; i < arcSteps; i++) {
          const pA = project(
            quadBezier3D(br.p0, br.p1, br.p2, i / arcSteps),
            scaleX,
            scaleY,
            yawOffset,
            pitchOffset
          );
          const pB = project(
            quadBezier3D(br.p0, br.p1, br.p2, (i + 1) / arcSteps),
            scaleX,
            scaleY,
            yawOffset,
            pitchOffset
          );
          const clarity = flankClarityFactor((pA.sx + pB.sx) * 0.5);
          ctx.strokeStyle = `rgba(139, 188, 235, ${0.14 * clarity * clampAlpha(pA.depth)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(pA.sx, pA.sy);
          ctx.lineTo(pB.sx, pB.sy);
          ctx.stroke();
        }

        // Spark packet along arc
        const sp = project(
          quadBezier3D(br.p0, br.p1, br.p2, br.sparkT),
          scaleX,
          scaleY,
          yawOffset,
          pitchOffset
        );
        const clarity = flankClarityFactor(sp.sx);
        const rHalo = isMobile ? 7 : 10;
        const g = ctx.createRadialGradient(sp.sx, sp.sy, 0, sp.sx, sp.sy, rHalo);
        g.addColorStop(
          0,
          br.iceWhite
            ? `rgba(230, 242, 255, ${0.9 * clarity})`
            : `rgba(165, 200, 240, ${0.85 * clarity})`
        );
        g.addColorStop(0.5, `rgba(139, 188, 235, ${0.28 * clarity})`);
        g.addColorStop(1, "rgba(4, 11, 20, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sp.sx, sp.sy, rHalo, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Counter-Rotating 3D Tilted Orbital Rings & Comet Pulses
      const activeRings = isMobile ? rings.slice(0, 2) : rings;
      for (const ring of activeRings) {
        const segs = isMobile ? 48 : 76;
        const stepDraw = ring.dashed ? 2 : 1;

        for (let i = 0; i < segs; i += stepDraw) {
          const tA = (i / segs) * Math.PI * 2;
          const tB = ((i + 1) / segs) * Math.PI * 2;
          const pA = project(ringPoint3D(ring, tA), scaleX, scaleY, yawOffset, pitchOffset);
          const pB = project(ringPoint3D(ring, tB), scaleX, scaleY, yawOffset, pitchOffset);
          const clarity = flankClarityFactor((pA.sx + pB.sx) * 0.5);
          const alpha = (ring.dashed ? 0.14 : 0.19) * clarity * clampAlpha(pA.depth);

          ctx.strokeStyle = `rgba(165, 200, 240, ${alpha})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(pA.sx, pA.sy);
          ctx.lineTo(pB.sx, pB.sy);
          ctx.stroke();
        }

        // Luminous Orbital Comet + Tapered Tail
        const cometTheta = elapsed * ring.speed + ring.cometOffset;
        const trailSegments = 6;
        const dir = ring.speed >= 0 ? -1 : 1;
        for (let k = trailSegments; k >= 0; k--) {
          const theta = cometTheta + dir * k * 0.055;
          const pt = project(ringPoint3D(ring, theta), scaleX, scaleY, yawOffset, pitchOffset);
          const clarity = flankClarityFactor(pt.sx);
          const falloff = (1 - k / (trailSegments + 1)) * clarity * clampAlpha(pt.depth);

          if (k === 0) {
            const cR = isMobile ? 8 : 11;
            const cGrad = ctx.createRadialGradient(pt.sx, pt.sy, 0, pt.sx, pt.sy, cR);
            cGrad.addColorStop(0, `rgba(230, 242, 255, ${0.95 * clarity})`);
            cGrad.addColorStop(0.45, `rgba(165, 200, 240, ${0.42 * clarity})`);
            cGrad.addColorStop(1, "rgba(4, 11, 20, 0)");
            ctx.fillStyle = cGrad;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, cR, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(165, 200, 240, ${0.42 * falloff})`;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, 1.8 * (1 - k * 0.12), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 4. Floating Wireframe 3D Geometric Prisms / Octahedrons
      for (const prism of prisms) {
        if (!prefersReducedMotion) {
          prism.rotX += dt * prism.spinX;
          prism.rotY += dt * prism.spinY;
          prism.rotZ += dt * prism.spinZ;
        }
        const floatY = prefersReducedMotion
          ? prism.by
          : prism.by + Math.sin(elapsed * 0.9 + prism.floatPhase) * 0.11;

        const cx = Math.cos(prism.rotX);
        const sx = Math.sin(prism.rotX);
        const cy = Math.cos(prism.rotY);
        const sy = Math.sin(prism.rotY);
        const cz = Math.cos(prism.rotZ);
        const sz = Math.sin(prism.rotZ);

        const transformedVerts = OCTA_VERTS.map((v) => {
          const vx = v.x * prism.scale;
          const vy = v.y * prism.scale * prism.elongateY;
          const vz = v.z * prism.scale;

          // Local X -> Y -> Z rotation
          const y1 = vy * cx - vz * sx;
          const z1 = vy * sx + vz * cx;
          const x2 = vx * cy + z1 * sy;
          const z2 = -vx * sy + z1 * cy;
          const x3 = x2 * cz - y1 * sz;
          const y3 = x2 * sz + y1 * cz;

          return project(
            { x: x3 + prism.bx, y: y3 + floatY, z: z2 + prism.bz },
            scaleX,
            scaleY,
            yawOffset,
            pitchOffset
          );
        });

        const centerProj = project(
          { x: prism.bx, y: floatY, z: prism.bz },
          scaleX,
          scaleY,
          yawOffset,
          pitchOffset
        );
        const clarity = flankClarityFactor(centerProj.sx);
        const depthA = clampAlpha(centerProj.depth);

        // Soft internal Cobalt facet halo
        const coreR = prism.scale * scaleX * 0.55;
        if (coreR > 4) {
          const coreGlow = ctx.createRadialGradient(
            centerProj.sx,
            centerProj.sy,
            0,
            centerProj.sx,
            centerProj.sy,
            coreR
          );
          coreGlow.addColorStop(0, `rgba(30, 75, 133, ${0.22 * clarity * depthA})`);
          coreGlow.addColorStop(1, "rgba(4, 11, 20, 0)");
          ctx.fillStyle = coreGlow;
          ctx.beginPath();
          ctx.arc(centerProj.sx, centerProj.sy, coreR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp crystalline wireframe edges
        ctx.strokeStyle = `rgba(165, 200, 240, ${0.34 * clarity * depthA})`;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        for (const [a, b] of OCTA_EDGES) {
          ctx.moveTo(transformedVerts[a].sx, transformedVerts[a].sy);
          ctx.lineTo(transformedVerts[b].sx, transformedVerts[b].sy);
        }
        ctx.stroke();

        // Subtle vertex glint dots
        ctx.fillStyle = `rgba(230, 242, 255, ${0.52 * clarity * depthA})`;
        for (const v of transformedVerts) {
          ctx.beginPath();
          ctx.arc(v.sx, v.sy, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Drifting Depth Dust Particles
      for (const d of dust) {
        const driftX = d.x + Math.sin(elapsed * 0.35 + d.phase) * 0.14;
        const driftY = d.y + Math.cos(elapsed * 0.4 + d.phase) * 0.12;
        const p = project(
          { x: driftX, y: driftY, z: d.z },
          scaleX,
          scaleY,
          yawOffset * 0.65,
          pitchOffset * 0.65
        );
        const clarity = flankClarityFactor(p.sx);
        const twinkle = 0.72 + 0.28 * Math.sin(elapsed * 2.0 + d.phase);
        ctx.fillStyle = `rgba(165, 200, 240, ${d.alpha * clarity * twinkle * clampAlpha(p.depth)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, d.radius * p.depth, 0, Math.PI * 2);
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
