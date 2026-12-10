"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface Node3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
}

interface Edge3D {
  a: number;
  b: number;
}

interface PulsePacket {
  edgeIdx: number;
  t: number;
  speed: number;
  forward: boolean;
  cyan: boolean;
}

interface NeuralCore3DProps {
  className?: string;
}

export function NeuralCore3D({ className = "" }: NeuralCore3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = false;
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();

    let yaw = 0.4;
    const pitch = 0.22;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    let nodes: Node3D[] = [];
    let edges: Edge3D[] = [];
    let pulses: PulsePacket[] = [];

    const buildNetwork = () => {
      const count = isMobile ? 28 : 54;
      nodes = [];
      edges = [];
      pulses = [];

      // Deterministic Fibonacci sphere distribution for balanced spatial topology
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / Math.max(1, count - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        // Subtle radial shell variation so network has volumetric depth
        const shellScale = 0.86 + ((i * 37) % 100) / 350;
        nodes.push({
          x: Math.cos(theta) * r * shellScale,
          y: y * shellScale,
          z: Math.sin(theta) * r * shellScale,
          vx: (((i * 19) % 11) - 5) * 0.002,
          vy: (((i * 23) % 11) - 5) * 0.002,
          radius: i % 5 === 0 ? 2.6 : 1.7,
          phase: i * 0.45,
        });
      }

      // Connect nearby nodes in 3D space with capped neighbor count
      const maxDistSq = isMobile ? 0.56 : 0.44;
      for (let i = 0; i < nodes.length; i++) {
        let connections = 0;
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dz = nodes[i].z - nodes[j].z;
          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq < maxDistSq && connections < 4) {
            edges.push({ a: i, b: j });
            connections++;
          }
        }
      }

      const pulseCount = Math.min(edges.length, isMobile ? 10 : 20);
      for (let i = 0; i < pulseCount; i++) {
        const edgeIdx = Math.floor((i * edges.length) / pulseCount);
        pulses.push({
          edgeIdx,
          t: (i * 0.17) % 1,
          speed: 0.28 + ((i * 13) % 10) * 0.025,
          forward: i % 2 === 0,
          cyan: i % 3 === 0,
        });
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextMobile = width < 768;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (nodes.length === 0 || nextMobile !== isMobile) {
        isMobile = nextMobile;
        buildNetwork();
      }
    };

    resize();

    const projected: { sx: number; sy: number; depth: number; alpha: number }[] = [];

    const renderFrame = (now: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);

      // Gentle slow rotation + smoothed mouse parallax
      if (!prefersReducedMotion) {
        yaw += dt * 0.12;
        mouseX += (targetMouseX - mouseX) * Math.min(1, dt * 5);
        mouseY += (targetMouseY - mouseY) * Math.min(1, dt * 5);
      }

      const activeYaw = yaw + mouseX * 0.32;
      const activePitch = pitch + mouseY * 0.22;

      const cosY = Math.cos(activeYaw);
      const sinY = Math.sin(activeYaw);
      const cosX = Math.cos(activePitch);
      const sinX = Math.sin(activePitch);

      // Position neural sphere subtly behind center-right hero visual balance
      const centerX = isMobile ? width * 0.5 : width * 0.62;
      const centerY = isMobile ? height * 0.45 : height * 0.48;
      const sphereRadius = Math.min(width, height) * (isMobile ? 0.36 : 0.39);
      const cameraDist = 3.2;

      projected.length = nodes.length;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        // Rotate around Y then X
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.x * sinY + n.z * cosY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = n.y * sinX + z1 * cosX;

        const perspective = cameraDist / (cameraDist - z2);
        const sx = centerX + x1 * sphereRadius * perspective;
        const sy = centerY + y2 * sphereRadius * perspective;
        const depthNorm = Math.max(0, Math.min(1, (z2 + 1) * 0.5));
        const alpha = 0.16 + depthNorm * 0.72;

        projected[i] = { sx, sy, depth: depthNorm, alpha };
      }

      // Draw soft radial atmosphere inside core
      const coreGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        sphereRadius * 1.15
      );
      coreGlow.addColorStop(0, "rgba(30, 75, 133, 0.22)");
      coreGlow.addColorStop(0.55, "rgba(10, 31, 61, 0.10)");
      coreGlow.addColorStop(1, "rgba(4, 11, 20, 0)");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, sphereRadius * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Draw synaptic edges
      ctx.lineWidth = 0.9;
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        const pA = projected[e.a];
        const pB = projected[e.b];
        const avgAlpha = (pA.alpha + pB.alpha) * 0.5;
        ctx.strokeStyle =
          avgAlpha > 0.55
            ? `rgba(139, 188, 235, ${Math.min(1, avgAlpha * 0.28).toFixed(3)})`
            : `rgba(30, 75, 133, ${Math.min(1, avgAlpha * 0.34).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(pA.sx, pA.sy);
        ctx.lineTo(pB.sx, pB.sy);
        ctx.stroke();
      }

      // Draw traveling luminous data packets along active edges
      if (!prefersReducedMotion && edges.length > 0) {
        for (let i = 0; i < pulses.length; i++) {
          const packet = pulses[i];
          packet.t += dt * packet.speed;
          if (packet.t >= 1) {
            packet.t = 0;
            packet.edgeIdx = (packet.edgeIdx + 7) % edges.length;
          }

          const e = edges[packet.edgeIdx];
          if (!e) continue;
          const pA = projected[e.a];
          const pB = projected[e.b];
          const progress = packet.forward ? packet.t : 1 - packet.t;
          const px = pA.sx + (pB.sx - pA.sx) * progress;
          const py = pA.sy + (pB.sy - pA.sy) * progress;
          const pAlpha = Math.min(1, ((pA.alpha + pB.alpha) * 0.5) * 1.0);

          ctx.fillStyle = packet.cyan
            ? `rgba(165, 200, 240, ${(pAlpha * 0.24).toFixed(3)})`
            : `rgba(30, 75, 133, ${(pAlpha * 0.32).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 4.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = packet.cyan
            ? `rgba(230, 242, 255, ${pAlpha.toFixed(3)})`
            : `rgba(165, 200, 240, ${pAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.05, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw neural nodes with subtle glow halo
      const pulseClock = now * 0.002;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const p = projected[i];
        const twinkle = prefersReducedMotion
          ? 1
          : 0.8 + Math.sin(pulseClock + n.phase) * 0.2;
        const size = n.radius * (0.72 + p.depth * 0.62);

        if (p.depth > 0.42) {
          ctx.fillStyle = `rgba(165, 200, 240, ${Math.min(1, p.alpha * 0.22 * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, size * 3.3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle =
          p.depth > 0.65
            ? `rgba(230, 242, 255, ${Math.min(1, p.alpha * 1.05 * twinkle).toFixed(3)})`
            : `rgba(139, 188, 235, ${Math.min(1, p.alpha * 0.92 * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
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

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const handlePointerMove = (e: MouseEvent) => {
      if (prefersReducedMotion || isMobile) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      targetMouseX = Math.max(-1, Math.min(1, nx));
      targetMouseY = Math.max(-1, Math.min(1, ny));
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isVisible) {
        startLoop();
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    startLoop();

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-85"
        style={{
          maskImage:
            "radial-gradient(ellipse 88% 82% at 58% 48%, black 42%, rgba(0,0,0,0.5) 74%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 88% 82% at 58% 48%, black 42%, rgba(0,0,0,0.5) 74%, transparent 100%)",
        }}
      />
    </div>
  );
}
