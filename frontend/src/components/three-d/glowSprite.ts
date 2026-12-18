export type GlowSpriteVariant = "iceWhite" | "iceBlue" | "cobalt";

export interface GlowSprites {
  iceWhite: HTMLCanvasElement;
  iceBlue: HTMLCanvasElement;
  cobalt: HTMLCanvasElement;
}

function makeSprite(stops: Array<[number, string]>, size = 96): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const gCtx = c.getContext("2d");
  if (!gCtx) return c;

  const half = size * 0.5;
  const grad = gCtx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  gCtx.fillStyle = grad;
  gCtx.fillRect(0, 0, size, size);
  return c;
}

let cachedSprites: GlowSprites | null = null;

/**
 * Lazily caches tiny 96x96 radial glow sprites on offscreen canvases so 3D loops
 * can stamp halos with drawImage() instead of calling createRadialGradient() every frame.
 */
export function getGlowSprites(): GlowSprites {
  if (cachedSprites) return cachedSprites;
  cachedSprites = {
    iceWhite: makeSprite([
      [0, "rgba(230, 242, 255, 1)"],
      [0.35, "rgba(165, 200, 240, 0.45)"],
      [0.72, "rgba(41, 91, 153, 0.12)"],
      [1, "rgba(4, 11, 20, 0)"],
    ]),
    iceBlue: makeSprite([
      [0, "rgba(165, 200, 240, 0.95)"],
      [0.42, "rgba(139, 188, 235, 0.35)"],
      [0.78, "rgba(23, 62, 115, 0.1)"],
      [1, "rgba(4, 11, 20, 0)"],
    ]),
    cobalt: makeSprite([
      [0, "rgba(30, 75, 133, 0.85)"],
      [0.52, "rgba(23, 62, 115, 0.35)"],
      [1, "rgba(4, 11, 20, 0)"],
    ], 160),
  };
  return cachedSprites;
}

export function stampGlow(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  x: number,
  y: number,
  radius: number,
  alpha = 1
) {
  if (alpha <= 0.005 || radius <= 0.5) return;
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * Math.min(1, alpha);
  const d = radius * 2;
  ctx.drawImage(sprite, x - radius, y - radius, d, d);
  ctx.globalAlpha = prev;
}
