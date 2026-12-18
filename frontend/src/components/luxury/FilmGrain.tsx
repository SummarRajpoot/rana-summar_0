"use client";

import { useEffect, useRef } from "react";

/**
 * Stamps a tiny 96x96 monochrome noise PNG data URL directly onto the overlay
 * element via ref on mount — zero React re-renders and zero SVG <feTurbulence>
 * per-frame compositing overhead.
 */
export function FilmGrain() {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;

    try {
      const size = 96;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const img = ctx.createImageData(size, size);
      const data = img.data;
      let seed = 1337;
      for (let i = 0; i < data.length; i += 4) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const v = (seed >>> 24) & 0xff;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 26;
      }
      ctx.putImageData(img, 0, 0);
      el.style.backgroundImage = `url(${canvas.toDataURL("image/png")})`;
    } catch {
      // Non-fatal visual enhancement
    }
  }, []);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990] select-none opacity-[0.045]"
      style={{
        backgroundRepeat: "repeat",
        transform: "translateZ(0)",
      }}
    />
  );
}
