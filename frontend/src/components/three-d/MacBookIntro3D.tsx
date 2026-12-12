"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type IntroStageCaption =
  | "INITIALIZING STUDIO"
  | "OPENING WORKSPACE"
  | "WELCOME";

export interface MacBookIntro3DProps {
  onComplete: () => void;
  onFallback?: () => void;
  onFrameProgress?: (progress01: number, caption: IntroStageCaption) => void;
}

const TOTAL_DURATION_MS = 7000;
const STAGE_1_END = 1400 / TOTAL_DURATION_MS; // 0.00s - 1.40s: Studio Awakening
const STAGE_2_END = 4300 / TOTAL_DURATION_MS; // 1.40s - 4.30s: Circular Orbit + Lid Opens
const STAGE_3_END = 5450 / TOTAL_DURATION_MS; // 4.30s - 5.45s: Hero Pause & Screen Boot
const HANDOVER_PROGRESS = 0.93; // Cross-fade trigger (~6.51s)

interface KeySpec {
  x: number;
  z: number;
  w: number;
  d: number;
  distNorm: number;
  label?: string;
  subLabel?: string;
  align?: "left" | "center" | "right";
  isTouchId?: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const p = 1 - clamp01(t);
  return 1 - p * p * p;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

function createRoundedRectShape(
  width: number,
  height: number,
  radius: number
): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.88)");
    grad.addColorStop(0.54, "rgba(2, 6, 14, 0.56)");
    grad.addColorStop(0.82, "rgba(4, 11, 20, 0.16)");
    grad.addColorStop(1, "rgba(4, 11, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createDeskGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 250);
    grad.addColorStop(0, "rgba(165, 200, 240, 0.22)");
    grad.addColorStop(0.36, "rgba(41, 91, 153, 0.14)");
    grad.addColorStop(0.72, "rgba(23, 62, 115, 0.04)");
    grad.addColorStop(1, "rgba(4, 11, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createDeskGridTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const step = 32;

    // Fine perspective grid hairlines
    ctx.strokeStyle = "rgba(165, 200, 240, 0.16)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }

    // Subtle concentric radar arcs centered under MacBook
    ctx.strokeStyle = "rgba(139, 188, 235, 0.14)";
    ctx.lineWidth = 1.2;
    for (const r of [140, 240, 350, 460]) {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Smooth radial edge fade into #040B14 fog
    ctx.globalCompositeOperation = "destination-in";
    const fade = ctx.createRadialGradient(
      size / 2,
      size / 2,
      90,
      size / 2,
      size / 2,
      size * 0.49
    );
    fade.addColorStop(0, "rgba(255, 255, 255, 0.9)");
    fade.addColorStop(0.55, "rgba(255, 255, 255, 0.45)");
    fade.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = "source-over";
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLightShaftTexture(): THREE.CanvasTexture {
  const W = 256;
  const H = 512;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, W, H);
    const hGrad = ctx.createLinearGradient(0, 0, W, 0);
    hGrad.addColorStop(0, "rgba(23, 62, 115, 0)");
    hGrad.addColorStop(0.28, "rgba(23, 62, 115, 0.35)");
    hGrad.addColorStop(0.5, "rgba(139, 188, 235, 0.72)");
    hGrad.addColorStop(0.72, "rgba(23, 62, 115, 0.35)");
    hGrad.addColorStop(1, "rgba(23, 62, 115, 0)");

    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = "destination-in";
    const vGrad = ctx.createLinearGradient(0, 0, 0, H);
    vGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
    vGrad.addColorStop(0.3, "rgba(255, 255, 255, 0.8)");
    vGrad.addColorStop(0.72, "rgba(255, 255, 255, 0.65)");
    vGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSpeakerGrilleTexture(): THREE.CanvasTexture {
  const W = 128;
  const H = 512;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#10141c";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#040609";
    const cols = 6;
    const rows = 58;
    const padX = 16;
    const padY = 16;
    const stepX = (W - padX * 2) / (cols - 1);
    const stepY = (H - padY * 2) / (rows - 1);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const offsetX = r % 2 === 0 ? 0 : stepX * 0.35;
        ctx.beginPath();
        ctx.arc(padX + c * stepX + offsetX, padY + r * stepY, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStarTexture(softBokeh: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (softBokeh) {
      grad.addColorStop(0, "rgba(230, 242, 255, 0.55)");
      grad.addColorStop(0.45, "rgba(165, 200, 240, 0.28)");
      grad.addColorStop(0.8, "rgba(41, 91, 153, 0.08)");
      grad.addColorStop(1, "rgba(4, 11, 20, 0)");
    } else {
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(0.24, "rgba(203, 226, 252, 0.72)");
      grad.addColorStop(0.55, "rgba(165, 200, 240, 0.16)");
      grad.addColorStop(1, "rgba(4, 11, 20, 0)");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    const ringGrad = ctx.createLinearGradient(48, 48, 208, 208);
    ringGrad.addColorStop(0, "rgba(203, 226, 252, 0.65)");
    ringGrad.addColorStop(0.5, "rgba(165, 200, 240, 0.25)");
    ringGrad.addColorStop(1, "rgba(203, 226, 252, 0.58)");
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 128, 72, 0, Math.PI * 2);
    ctx.stroke();

    const textGrad = ctx.createLinearGradient(70, 80, 190, 175);
    textGrad.addColorStop(0, "#E6F2FF");
    textGrad.addColorStop(0.55, "#A5C8F0");
    textGrad.addColorStop(1, "#7FA6D4");
    ctx.fillStyle = textGrad;
    ctx.font = "600 66px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("RS", 128, 132);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildMacBookKeyboardLayout(
  kbWellW: number,
  kbWellD: number,
  kbWellZ: number
): KeySpec[] {
  const keys: KeySpec[] = [];
  const totalRows = 6;
  const gapX = 0.022;
  const gapZ = 0.022;
  const usableW = kbWellW - 0.06;
  const rowH = (kbWellD - 0.06 - (totalRows - 1) * gapZ) / totalRows;
  const startZ = kbWellZ - (kbWellD - 0.06) / 2 + rowH / 2;

  type RowKeyDef = { u: number; label?: string; sub?: string; align?: "left" | "center" | "right"; touchId?: boolean };
  const rowDefs: RowKeyDef[][] = [
    // Row 0: Function row + Touch ID (14 keys = 14.5 units)
    [
      { u: 1.5, label: "esc", align: "left" },
      { u: 1, label: "F1" }, { u: 1, label: "F2" }, { u: 1, label: "F3" },
      { u: 1, label: "F4" }, { u: 1, label: "F5" }, { u: 1, label: "F6" },
      { u: 1, label: "F7" }, { u: 1, label: "F8" }, { u: 1, label: "F9" },
      { u: 1, label: "F10" }, { u: 1, label: "F11" }, { u: 1, label: "F12" },
      { u: 1, touchId: true },
    ],
    // Row 1: Number row (14.5 units)
    [
      { u: 1, label: "`", sub: "~" },
      { u: 1, label: "1", sub: "!" }, { u: 1, label: "2", sub: "@" },
      { u: 1, label: "3", sub: "#" }, { u: 1, label: "4", sub: "$" },
      { u: 1, label: "5", sub: "%" }, { u: 1, label: "6", sub: "^" },
      { u: 1, label: "7", sub: "&" }, { u: 1, label: "8", sub: "*" },
      { u: 1, label: "9", sub: "(" }, { u: 1, label: "0", sub: ")" },
      { u: 1, label: "-", sub: "_" }, { u: 1, label: "=", sub: "+" },
      { u: 1.5, label: "delete", align: "right" },
    ],
    // Row 2: QWERTY (14.5 units)
    [
      { u: 1.5, label: "tab", align: "left" },
      { u: 1, label: "Q" }, { u: 1, label: "W" }, { u: 1, label: "E" },
      { u: 1, label: "R" }, { u: 1, label: "T" }, { u: 1, label: "Y" },
      { u: 1, label: "U" }, { u: 1, label: "I" }, { u: 1, label: "O" },
      { u: 1, label: "P" }, { u: 1, label: "[", sub: "{" },
      { u: 1, label: "]", sub: "}" }, { u: 1, label: "\\", sub: "|" },
    ],
    // Row 3: ASDF (14.5 units)
    [
      { u: 1.75, label: "caps lock", align: "left" },
      { u: 1, label: "A" }, { u: 1, label: "S" }, { u: 1, label: "D" },
      { u: 1, label: "F" }, { u: 1, label: "G" }, { u: 1, label: "H" },
      { u: 1, label: "J" }, { u: 1, label: "K" }, { u: 1, label: "L" },
      { u: 1, label: ";", sub: ":" }, { u: 1, label: "'", sub: '"' },
      { u: 1.75, label: "return", align: "right" },
    ],
    // Row 4: ZXCV (14.5 units)
    [
      { u: 2.25, label: "shift", align: "left" },
      { u: 1, label: "Z" }, { u: 1, label: "X" }, { u: 1, label: "C" },
      { u: 1, label: "V" }, { u: 1, label: "B" }, { u: 1, label: "N" },
      { u: 1, label: "M" }, { u: 1, label: ",", sub: "<" },
      { u: 1, label: ".", sub: ">" }, { u: 1, label: "/", sub: "?" },
      { u: 2.25, label: "shift", align: "right" },
    ],
  ];

  let maxDist = 0.001;
  const pushKey = (spec: Omit<KeySpec, "distNorm">) => {
    const dist = Math.hypot(spec.x / 1.4, (spec.z - kbWellZ) / 0.5);
    if (dist > maxDist) maxDist = dist;
    keys.push({ ...spec, distNorm: dist });
  };

  // Top 5 full-height rows
  rowDefs.forEach((defs, rIdx) => {
    const totalU = defs.reduce((s, k) => s + k.u, 0);
    const totalGap = (defs.length - 1) * gapX;
    const unitW = (usableW - totalGap) / totalU;
    let cursorX = -usableW / 2;
    const z = startZ + rIdx * (rowH + gapZ);

    for (const def of defs) {
      const kw = def.u * unitW;
      pushKey({
        x: cursorX + kw / 2,
        z,
        w: kw,
        d: rowH,
        label: def.label,
        subLabel: def.sub,
        align: def.align,
        isTouchId: def.touchId,
      });
      cursorX += kw + gapX;
    }
  });

  // Row 5: Bottom modifier row + Spacebar + Inverted-T arrow keys (14.5 units)
  const bottomLeftDefs: RowKeyDef[] = [
    { u: 1.0, label: "fn", align: "left" },
    { u: 1.0, label: "control" },
    { u: 1.0, label: "option" },
    { u: 1.25, label: "⌘" },
    { u: 5.0 }, // Spacebar (blank)
    { u: 1.25, label: "⌘" },
    { u: 1.0, label: "option" },
  ];
  const row5GapCount = bottomLeftDefs.length + 2; // 7 keys + 3 arrow columns = 10 horizontal slots -> 9 gaps
  const unitW5 = (usableW - row5GapCount * gapX) / 14.5;
  const z5 = startZ + 5 * (rowH + gapZ);
  let cursorX5 = -usableW / 2;

  for (const def of bottomLeftDefs) {
    const kw = def.u * unitW5;
    pushKey({
      x: cursorX5 + kw / 2,
      z: z5,
      w: kw,
      d: rowH,
      label: def.label,
      align: def.align,
    });
    cursorX5 += kw + gapX;
  }

  // Inverted-T Arrows (3 units wide: Left, Half Up/Down, Right)
  const arrowW = 1.0 * unitW5;
  const halfH = (rowH - 0.012) / 2;
  // Left arrow (half-height aligned bottom)
  pushKey({
    x: cursorX5 + arrowW / 2,
    z: z5 + rowH / 2 - halfH / 2,
    w: arrowW,
    d: halfH,
    label: "◀",
  });
  cursorX5 += arrowW + gapX;

  // Up arrow (top half) & Down arrow (bottom half)
  pushKey({
    x: cursorX5 + arrowW / 2,
    z: z5 - rowH / 2 + halfH / 2,
    w: arrowW,
    d: halfH,
    label: "▲",
  });
  pushKey({
    x: cursorX5 + arrowW / 2,
    z: z5 + rowH / 2 - halfH / 2,
    w: arrowW,
    d: halfH,
    label: "▼",
  });
  cursorX5 += arrowW + gapX;

  // Right arrow (half-height aligned bottom)
  pushKey({
    x: cursorX5 + arrowW / 2,
    z: z5 + rowH / 2 - halfH / 2,
    w: arrowW,
    d: halfH,
    label: "▶",
  });

  keys.forEach((k) => {
    k.distNorm = k.distNorm / maxDist;
  });
  return keys;
}

function renderKeyboardLegendsTexture(
  ctx: CanvasRenderingContext2D,
  keys: KeySpec[],
  kbWellW: number,
  kbWellD: number,
  kbWellZ: number,
  waveProgress: number
) {
  const CW = 2048;
  const CH = 768;
  ctx.clearRect(0, 0, CW, CH);

  const p = clamp01(waveProgress);
  if (p <= 0.005) return;

  const toCanvasX = (worldX: number) => ((worldX + kbWellW / 2) / kbWellW) * CW;
  const toCanvasY = (worldZ: number) =>
    ((worldZ - (kbWellZ - kbWellD / 2)) / kbWellD) * CH;
  const scaleW = CW / kbWellW;
  const scaleH = CH / kbWellD;

  for (const k of keys) {
    const keyAlpha = easeOutCubic(
      clamp01((p * 1.48 - k.distNorm * 0.48) / 0.52)
    );
    if (keyAlpha <= 0.01) continue;

    const cx = toCanvasX(k.x);
    const cy = toCanvasY(k.z);
    const kw = k.w * scaleW;
    const kh = k.d * scaleH;

    ctx.save();
    ctx.globalAlpha = keyAlpha * 0.94;

    if (k.isTouchId) {
      // Crisp recessed circular Touch ID ring on top-right key
      const r = Math.min(kw, kh) * 0.34;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      continue;
    }

    if (!k.label) {
      ctx.restore();
      continue;
    }

    ctx.fillStyle = "#FFFFFF";
    const isWordKey = k.label.length > 2 || k.label === "fn";
    const isArrow =
      k.label === "◀" || k.label === "▶" || k.label === "▲" || k.label === "▼";

    if (isArrow) {
      ctx.font = "600 15px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(k.label, cx, cy);
    } else if (isWordKey) {
      ctx.font = "500 17px system-ui, -apple-system, sans-serif";
      ctx.textBaseline = "bottom";
      const padX = 11;
      const bottomY = cy + kh / 2 - 9;
      if (k.align === "left") {
        ctx.textAlign = "left";
        ctx.fillText(k.label, cx - kw / 2 + padX, bottomY);
      } else if (k.align === "right") {
        ctx.textAlign = "right";
        ctx.fillText(k.label, cx + kw / 2 - padX, bottomY);
      } else {
        ctx.textAlign = "center";
        ctx.fillText(k.label, cx, bottomY);
      }
    } else if (k.subLabel) {
      ctx.font = "500 17px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(k.subLabel, cx, cy - kh * 0.2);
      ctx.font = "500 20px system-ui, -apple-system, sans-serif";
      ctx.fillText(k.label, cx, cy + kh * 0.22);
    } else {
      const isFKey = k.label.startsWith("F") && k.label.length <= 3;
      ctx.font = isFKey
        ? "500 17px system-ui, -apple-system, sans-serif"
        : k.label === "⌘"
        ? "500 22px system-ui, -apple-system, sans-serif"
        : "500 26px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(k.label, cx, cy + 1);
    }

    ctx.restore();
  }
}

interface RichToken {
  text: string;
  highlight?: boolean;
}

function renderRichBioParagraph(
  ctx: CanvasRenderingContext2D,
  tokens: RichToken[],
  startX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
) {
  const fontNormal =
    '300 24px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  const fontBold =
    '500 24px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

  const lines: RichToken[][] = [];
  let currentLine: RichToken[] = [];
  let currentWidth = 0;

  for (const token of tokens) {
    ctx.font = token.highlight ? fontBold : fontNormal;
    const wordWidth = ctx.measureText(token.text).width;
    const spaceWidth = currentLine.length > 0 ? ctx.measureText(" ").width : 0;

    if (currentLine.length > 0 && currentWidth + spaceWidth + wordWidth > maxWidth) {
      lines.push(currentLine);
      currentLine = [token];
      currentWidth = wordWidth;
    } else {
      currentLine.push(token);
      currentWidth += spaceWidth + wordWidth;
    }
  }
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  lines.forEach((lineTokens, rowIdx) => {
    let cursorX = startX;
    const y = startY + rowIdx * lineHeight;
    lineTokens.forEach((tok, idx) => {
      if (idx > 0) {
        ctx.font = fontNormal;
        cursorX += ctx.measureText(" ").width;
      }
      ctx.font = tok.highlight ? fontBold : fontNormal;
      ctx.fillStyle = tok.highlight ? "#F8FAFC" : "#CBD8E8";
      ctx.fillText(tok.text, cursorX, y);
      cursorX += ctx.measureText(tok.text).width;
    });
  });
}

function createHeroPreviewCanvas(
  portraitImg: HTMLImageElement | null,
  targetCanvas?: HTMLCanvasElement
): HTMLCanvasElement {
  const W = 1920;
  const H = 1200;
  const canvas = targetCanvas ?? document.createElement("canvas");
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext("2d");

  if (!ctx) return canvas;

  // 1. Deep Obsidian Navy backdrop matching page.tsx & globals.css
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#050E1B");
  bgGrad.addColorStop(0.55, "#040B14");
  bgGrad.addColorStop(1, "#030811");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Studio Cobalt Hero Backdrop Spotlight + Bottom Horizon Mist
  const heroSpotlight = ctx.createRadialGradient(960, 420, 40, 960, 420, 920);
  heroSpotlight.addColorStop(0, "rgba(41, 91, 153, 0.24)");
  heroSpotlight.addColorStop(0.42, "rgba(23, 62, 115, 0.16)");
  heroSpotlight.addColorStop(0.75, "rgba(10, 31, 61, 0.08)");
  heroSpotlight.addColorStop(1, "rgba(4, 11, 20, 0)");
  ctx.fillStyle = heroSpotlight;
  ctx.fillRect(0, 0, W, H);

  const horizonGlow = ctx.createRadialGradient(960, H, 20, 960, H, 680);
  horizonGlow.addColorStop(0, "rgba(148, 194, 242, 0.2)");
  horizonGlow.addColorStop(0.5, "rgba(23, 62, 115, 0.08)");
  horizonGlow.addColorStop(1, "rgba(4, 11, 20, 0)");
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, H - 340, W, 340);

  // Subtle NeuralCore3D Constellation behind right Hero stage
  const netNodes: [number, number][] = [
    [1080, 230], [1280, 170], [1510, 210], [1710, 310],
    [1140, 470], [1360, 410], [1600, 480], [1760, 620],
    [1190, 740], [1440, 800], [1680, 860], [1020, 910],
  ];
  ctx.strokeStyle = "rgba(165, 200, 240, 0.14)";
  ctx.lineWidth = 1.4;
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 6], [3, 7],
    [4, 5], [5, 6], [6, 7], [4, 8], [5, 8], [6, 9], [7, 10],
    [8, 9], [9, 10], [8, 11],
  ];
  for (const [a, b] of edges) {
    ctx.beginPath();
    ctx.moveTo(netNodes[a][0], netNodes[a][1]);
    ctx.lineTo(netNodes[b][0], netNodes[b][1]);
    ctx.stroke();
  }
  for (const [nx, ny] of netNodes) {
    ctx.fillStyle = "rgba(203, 226, 252, 0.5)";
    ctx.beginPath();
    ctx.arc(nx, ny, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Minimalist Glass Top Navbar (1:1 with Navbar.tsx)
  ctx.fillStyle = "rgba(4, 11, 20, 0.7)";
  ctx.fillRect(0, 0, W, 88);
  ctx.strokeStyle = "rgba(165, 200, 240, 0.1)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 88);
  ctx.lineTo(W, 88);
  ctx.stroke();

  ctx.fillStyle = "#F8FAFC";
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Rana Summar", 216, 45);

  ctx.fillStyle = "#8A9FB8";
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  const navItems = ["Services", "Projects", "Experience", "About", "More ▾"];
  let navX = 685;
  for (const item of navItems) {
    ctx.fillText(item, navX, 45);
    navX += 116;
  }

  drawRoundedRect(ctx, 1546, 22, 158, 44, 22);
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(165, 200, 240, 0.28)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = "#F8FAFC";
  ctx.font = '500 17px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("Let's talk", 1625, 45);

  // 3. Left Column: Live Hero Copy (Exact data from page.tsx)
  const leftX = 216;

  // Typewriter Eyebrow Pill
  drawRoundedRect(ctx, leftX, 246, 376, 42, 21);
  ctx.fillStyle = "rgba(11, 24, 43, 0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(154, 194, 240, 0.2)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = "#A5C8F0";
  ctx.beginPath();
  ctx.arc(leftX + 24, 267, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#CBE2FC";
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("FULL-STACK AI DEVELOPER |", leftX + 42, 268);

  // Exact Oversized H1: Rana Summar
  ctx.fillStyle = "#F8FAFC";
  ctx.font = '300 112px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Rana", leftX, 396);
  const ranaWidth = ctx.measureText("Rana ").width;

  const summarGrad = ctx.createLinearGradient(
    leftX + ranaWidth,
    310,
    leftX + ranaWidth + 430,
    410
  );
  summarGrad.addColorStop(0, "#A5C8F0");
  summarGrad.addColorStop(0.55, "#CBE2FC");
  summarGrad.addColorStop(1, "#A5C8F0");
  ctx.fillStyle = summarGrad;
  ctx.font = '400 112px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText("Summar", leftX + ranaWidth, 396);

  // Exact Bio Paragraph from page.tsx
  const bioText =
    "Final-year BS Software Engineering student at the University of Agriculture, Faisalabad, and freelance Full-Stack AI Developer. I design, build and deploy AI agents and full-stack web applications with Next.js, FastAPI, LangChain and LangGraph.";
  const highlightWords = new Set(["Next.js,", "FastAPI,", "LangChain", "LangGraph."]);
  const bioTokens: RichToken[] = bioText.split(" ").map((word) => ({
    text: word,
    highlight: highlightWords.has(word),
  }));
  renderRichBioParagraph(ctx, bioTokens, leftX, 444, 760, 41);

  // Primary & Secondary CTAs
  drawRoundedRect(ctx, leftX, 668, 240, 62, 31);
  const btnGrad = ctx.createLinearGradient(leftX, 668, leftX + 240, 730);
  btnGrad.addColorStop(0, "#A4C8F7");
  btnGrad.addColorStop(1, "#C9E1FF");
  ctx.fillStyle = btnGrad;
  ctx.fill();
  ctx.fillStyle = "#050E1B";
  ctx.font = '600 19px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("View Projects  →", leftX + 120, 700);

  drawRoundedRect(ctx, leftX + 258, 668, 224, 62, 31);
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(165, 200, 240, 0.28)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText("Read My Story", leftX + 370, 700);

  // Micro-Links Row: Fiverr ↗ · Upwork ↗ · Download CV ↓
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = '500 17px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

  let mx = leftX + 2;
  const microY = 772;
  const drawMicroItem = (dotColor: string, label: string, arrow: string) => {
    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(mx + 6, microY, 6, 0, Math.PI * 2);
    ctx.fill();
    mx += 20;
    ctx.fillStyle = "#8A9FB8";
    ctx.fillText(label, mx, microY);
    mx += ctx.measureText(label).width + 6;
    ctx.fillStyle = "#7FA6D4";
    ctx.fillText(arrow, mx, microY);
    mx += ctx.measureText(arrow).width + 16;
  };
  const drawMicroSep = () => {
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillText("·", mx, microY);
    mx += 22;
  };

  drawMicroItem("#1DBF73", "Fiverr", "↗");
  drawMicroSep();
  drawMicroItem("#14A800", "Upwork", "↗");
  drawMicroSep();
  drawMicroItem("#A5C8F0", "Download CV", "↓");

  // Meta Line
  ctx.fillStyle = "rgba(138, 159, 184, 0.88)";
  ctx.font = '400 16px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText(
    "Hafizabad, Pakistan   |   Freelance on Fiverr   |   BS Software Engineering, UAF",
    leftX + 2,
    822
  );

  // 4. Right Column: Real HeroPhoto Editorial Frame + Real Portrait (/images/mine.png)
  const cardX = 1236;
  const cardY = 236;
  const cardW = 468;
  const cardH = 585; // exact 4:5 native portrait ratio

  const cardGlow = ctx.createRadialGradient(
    cardX + cardW / 2,
    cardY + cardH / 2,
    40,
    cardX + cardW / 2,
    cardY + cardH / 2,
    360
  );
  cardGlow.addColorStop(0, "rgba(165, 200, 240, 0.24)");
  cardGlow.addColorStop(0.55, "rgba(41, 91, 153, 0.12)");
  cardGlow.addColorStop(1, "rgba(4, 11, 20, 0)");
  ctx.fillStyle = cardGlow;
  ctx.fillRect(cardX - 110, cardY - 110, cardW + 220, cardH + 220);

  // Outer Frosted Glass Frame
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 34);
  const frameGrad = ctx.createLinearGradient(
    cardX,
    cardY,
    cardX + cardW,
    cardY + cardH
  );
  frameGrad.addColorStop(0, "rgba(165, 200, 240, 0.34)");
  frameGrad.addColorStop(0.5, "rgba(23, 62, 115, 0.26)");
  frameGrad.addColorStop(1, "rgba(154, 194, 240, 0.1)");
  ctx.fillStyle = frameGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(165, 200, 240, 0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner Clipped Real Portrait Image
  const innerX = cardX + 8;
  const innerY = cardY + 8;
  const innerW = cardW - 16;
  const innerH = cardH - 16;

  ctx.save();
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(innerX, innerY, innerW, innerH, 26);
    ctx.closePath();
  } else {
    drawRoundedRect(ctx, innerX, innerY, innerW, innerH, 26);
  }
  ctx.clip();

  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
    // Object-cover crop calculation preserving exact native proportions
    const imgW = portraitImg.naturalWidth;
    const imgH = portraitImg.naturalHeight;
    const imgAspect = imgW / imgH;
    const boxAspect = innerW / innerH;
    let sx = 0;
    let sy = 0;
    let sw = imgW;
    let sh = imgH;
    if (imgAspect > boxAspect) {
      sw = imgH * boxAspect;
      sx = (imgW - sw) * 0.5;
    } else {
      sh = imgW / boxAspect;
      sy = (imgH - sh) * 0.3;
    }
    ctx.drawImage(portraitImg, sx, sy, sw, sh, innerX, innerY, innerW, innerH);

    // Subtle Cool Slate Studio Tint matching HeroPhoto.tsx
    ctx.fillStyle = "rgba(6, 20, 42, 0.22)";
    ctx.fillRect(innerX, innerY, innerW, innerH);
  } else {
    // Clean dark Obsidian-Cobalt fallback while image finishes loading
    const fallbackGrad = ctx.createLinearGradient(
      innerX,
      innerY,
      innerX,
      innerY + innerH
    );
    fallbackGrad.addColorStop(0, "#0A1F3D");
    fallbackGrad.addColorStop(1, "#040B14");
    ctx.fillStyle = fallbackGrad;
    ctx.fillRect(innerX, innerY, innerW, innerH);
  }

  // Top edge & Bottom Obsidian Anchor Vignette matching HeroPhoto.tsx
  const topVig = ctx.createLinearGradient(0, innerY, 0, innerY + 84);
  topVig.addColorStop(0, "rgba(4, 11, 20, 0.45)");
  topVig.addColorStop(1, "rgba(4, 11, 20, 0)");
  ctx.fillStyle = topVig;
  ctx.fillRect(innerX, innerY, innerW, 84);

  const botVig = ctx.createLinearGradient(
    0,
    innerY + innerH - 150,
    0,
    innerY + innerH
  );
  botVig.addColorStop(0, "rgba(4, 11, 20, 0)");
  botVig.addColorStop(0.6, "rgba(4, 11, 20, 0.42)");
  botVig.addColorStop(1, "rgba(4, 11, 20, 0.92)");
  ctx.fillStyle = botVig;
  ctx.fillRect(innerX, innerY + innerH - 150, innerW, 150);
  ctx.restore();

  // Floating 3 Tech Chips matching HeroPhoto.tsx
  const chips: {
    x: number;
    y: number;
    w: number;
    label: string;
    dotColor: string;
    textColor: string;
  }[] = [
    {
      x: cardX + 26,
      y: cardY - 20,
      w: 124,
      label: "Next.js",
      dotColor: "#F8FAFC",
      textColor: "#F8FAFC",
    },
    {
      x: cardX + cardW - 102,
      y: cardY + 66,
      w: 128,
      label: "FastAPI",
      dotColor: "#009688",
      textColor: "#F8FAFC",
    },
    {
      x: cardX - 28,
      y: cardY + cardH - 84,
      w: 146,
      label: "LangGraph",
      dotColor: "#CBE2FC",
      textColor: "#CBE2FC",
    },
  ];
  for (const chip of chips) {
    drawRoundedRect(ctx, chip.x, chip.y, chip.w, 40, 20);
    ctx.fillStyle = "rgba(11, 24, 43, 0.9)";
    ctx.fill();
    ctx.strokeStyle = "rgba(165, 200, 240, 0.34)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = chip.dotColor;
    ctx.beginPath();
    ctx.arc(chip.x + 21, chip.y + 20, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = chip.textColor;
    ctx.font = '500 15px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(chip.label, chip.x + 36, chip.y + 21);
  }

  // 5. Subtle Bottom-Right Chat with Summar AI Pill matching AIChatBot
  const chatX = W - 366;
  const chatY = H - 104;
  drawRoundedRect(ctx, chatX, chatY, 246, 52, 26);
  ctx.fillStyle = "rgba(11, 24, 43, 0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(165, 200, 240, 0.24)";
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.fillStyle = "#F8FAFC";
  ctx.font = '500 15px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Chat with Summar AI  ✦", chatX + 123, chatY + 27);

  ctx.fillStyle = "#CBE2FC";
  ctx.beginPath();
  ctx.arc(W - 76, chatY + 26, 31, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#050E1B";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(W - 88, chatY + 16, 24, 19);

  // 6. Bottom-Center Scroll Mouse Indicator matching page.tsx
  drawRoundedRect(ctx, W / 2 - 15, H - 82, 30, 50, 15);
  ctx.strokeStyle = "rgba(154, 194, 240, 0.25)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = "#A5C8F0";
  ctx.beginPath();
  ctx.arc(W / 2, H - 64, 4, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

function renderDynamicScreenBoot(
  screenCtx: CanvasRenderingContext2D,
  heroPreview: HTMLCanvasElement,
  bootProgress: number
) {
  const W = 1920;
  const H = 1200;
  const p = clamp01(bootProgress);

  screenCtx.fillStyle = "#040B14";
  screenCtx.fillRect(0, 0, W, H);

  if (p < 0.72) {
    const wakeFade = easeOutCubic(clamp01(p / 0.32));
    const exitFade = 1 - easeInOutCubic(clamp01((p - 0.56) / 0.16));
    const bootAlpha = wakeFade * exitFade;

    const aura = screenCtx.createRadialGradient(
      W / 2,
      H / 2,
      12,
      W / 2,
      H / 2,
      680
    );
    aura.addColorStop(0, `rgba(165, 200, 240, ${0.22 * wakeFade})`);
    aura.addColorStop(0.42, `rgba(23, 62, 115, ${0.26 * wakeFade})`);
    aura.addColorStop(1, "rgba(4, 11, 20, 0)");
    screenCtx.fillStyle = aura;
    screenCtx.fillRect(0, 0, W, H);

    if (bootAlpha > 0.01) {
      screenCtx.save();
      screenCtx.globalAlpha = bootAlpha;

      screenCtx.strokeStyle = "rgba(165, 200, 240, 0.38)";
      screenCtx.lineWidth = 3;
      screenCtx.beginPath();
      screenCtx.arc(W / 2, H / 2 - 52, 78, 0, Math.PI * 2);
      screenCtx.stroke();

      const textGrad = screenCtx.createLinearGradient(
        W / 2 - 55,
        H / 2 - 96,
        W / 2 + 55,
        H / 2
      );
      textGrad.addColorStop(0, "#E6F2FF");
      textGrad.addColorStop(0.55, "#A5C8F0");
      textGrad.addColorStop(1, "#7FA6D4");
      screenCtx.fillStyle = textGrad;
      screenCtx.font = "600 66px system-ui, -apple-system, sans-serif";
      screenCtx.textAlign = "center";
      screenCtx.textBaseline = "middle";
      screenCtx.fillText("RS", W / 2, H / 2 - 50);

      screenCtx.fillStyle = "#8A9FB8";
      screenCtx.font = "500 22px monospace";
      screenCtx.fillText("RANA SUMMAR  •  AI SYSTEMS", W / 2, H / 2 + 64);

      const barW = 420;
      const barH = 6;
      const barX = W / 2 - barW / 2;
      const barY = H / 2 + 114;
      const barFill = easeInOutCubic(clamp01((p - 0.14) / 0.44));

      drawRoundedRect(screenCtx, barX, barY, barW, barH, 3);
      screenCtx.fillStyle = "rgba(165, 200, 240, 0.14)";
      screenCtx.fill();

      if (barFill > 0.01) {
        drawRoundedRect(
          screenCtx,
          barX,
          barY,
          Math.max(10, barW * barFill),
          barH,
          3
        );
        const barGrad = screenCtx.createLinearGradient(
          barX,
          barY,
          barX + barW,
          barY
        );
        barGrad.addColorStop(0, "#7FA6D4");
        barGrad.addColorStop(1, "#CBE2FC");
        screenCtx.fillStyle = barGrad;
        screenCtx.fill();
      }

      screenCtx.restore();
    }
  }

  if (p >= 0.56) {
    const heroAlpha = easeInOutCubic(clamp01((p - 0.56) / 0.34));
    screenCtx.save();
    screenCtx.globalAlpha = heroAlpha;
    screenCtx.drawImage(heroPreview, 0, 0);
    screenCtx.restore();
  }
}

export function MacBookIntro3D({
  onComplete,
  onFallback,
  onFrameProgress,
}: MacBookIntro3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onFallbackRef = useRef(onFallback);
  const onFrameProgressRef = useRef(onFrameProgress);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onFallbackRef.current = onFallback;
    onFrameProgressRef.current = onFrameProgress;
  }, [onComplete, onFallback, onFrameProgress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobileViewport = width < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      onFallbackRef.current?.();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      onFallbackRef.current?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#040B14");
    scene.fog = new THREE.FogExp2("#040B14", 0.075);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 65);

    // Disposables tracker for 100% WebGL cleanup
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // ── Studio Lighting ───────────────────────────────────────────────────────
    const ambientLight = new THREE.AmbientLight(0x162b4d, 0.96);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xa5c8f0, 0x040b14, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xcbe2fc, 2.2);
    keyLight.position.set(-2.6, 5.2, 3.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa5c8f0, 2.6);
    rimLight.position.set(-3.6, 2.9, -4.5);
    scene.add(rimLight);

    const sideFillLight = new THREE.DirectionalLight(0x295b99, 1.35);
    sideFillLight.position.set(4.2, 1.6, -2.0);
    scene.add(sideFillLight);

    // Placed low/forward over keyboard deck so it illuminates keys without glaring off display
    const screenBounceLight = new THREE.PointLight(0xa5c8f0, 0, 5.0, 1.8);
    screenBounceLight.position.set(0, 0.68, 0.25);
    scene.add(screenBounceLight);

    // ── Studio Desk Plane, Horizon Grid, Glow & Dual Energy Ripples ───────────
    const deskGeo = trackGeo(new THREE.PlaneGeometry(38, 38));
    const deskMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x050d1a,
        roughness: 0.44,
        metalness: 0.36,
      })
    );
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.rotation.x = -Math.PI / 2;
    deskMesh.position.y = 0;
    scene.add(deskMesh);

    const deskGridTex = trackTex(createDeskGridTexture());
    const deskGridGeo = trackGeo(new THREE.PlaneGeometry(24, 24));
    const deskGridMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: deskGridTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    const deskGrid = new THREE.Mesh(deskGridGeo, deskGridMat);
    deskGrid.rotation.x = -Math.PI / 2;
    deskGrid.position.set(0, 0.0015, 0);
    scene.add(deskGrid);

    const deskGlowTex = trackTex(createDeskGlowTexture());
    const deskGlowGeo = trackGeo(new THREE.PlaneGeometry(9.5, 7.5));
    const deskGlowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: deskGlowTex,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
      })
    );
    const deskGlow = new THREE.Mesh(deskGlowGeo, deskGlowMat);
    deskGlow.rotation.x = -Math.PI / 2;
    deskGlow.position.set(0, 0.002, 0.1);
    scene.add(deskGlow);

    // Dual staggered energy pulse rings on desk
    const pulseRingGeo1 = trackGeo(new THREE.RingGeometry(1.72, 1.77, 72));
    const pulseRingMat1 = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xa5c8f0,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const pulseRing1 = new THREE.Mesh(pulseRingGeo1, pulseRingMat1);
    pulseRing1.rotation.x = -Math.PI / 2;
    pulseRing1.position.set(0, 0.0055, 0);
    scene.add(pulseRing1);

    const pulseRingGeo2 = trackGeo(new THREE.RingGeometry(1.66, 1.7, 72));
    const pulseRingMat2 = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xcbe2fc,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const pulseRing2 = new THREE.Mesh(pulseRingGeo2, pulseRingMat2);
    pulseRing2.rotation.x = -Math.PI / 2;
    pulseRing2.position.set(0, 0.006, 0);
    scene.add(pulseRing2);

    const shadowTex = trackTex(createContactShadowTexture());
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(4.4, 3.2));
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      })
    );
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, 0.004, 0.02);
    scene.add(contactShadow);

    // ── Volumetric Studio Light Shafts (Aurora Backlight Wash) ────────────────
    const shaftTex = trackTex(createLightShaftTexture());
    const shaftGeo = trackGeo(new THREE.PlaneGeometry(4.4, 9.8));
    const shaftGroup = new THREE.Group();
    scene.add(shaftGroup);

    const shaftSpecs = [
      { x: -2.4, y: 3.4, z: -4.2, rotZ: -0.26, color: 0x173e73, baseOp: 0.22 },
      { x: 0.3, y: 3.6, z: -4.8, rotZ: 0.14, color: 0x8bbceb, baseOp: 0.16 },
      { x: 2.7, y: 3.2, z: -3.9, rotZ: 0.32, color: 0x173e73, baseOp: 0.2 },
    ];
    const shaftMeshes: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; baseX: number; baseOp: number }[] = [];

    for (const spec of shaftSpecs) {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          map: shaftTex,
          color: spec.color,
          transparent: true,
          opacity: spec.baseOp,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const mesh = new THREE.Mesh(shaftGeo, mat);
      mesh.position.set(spec.x, spec.y, spec.z);
      mesh.rotation.z = spec.rotZ;
      shaftGroup.add(mesh);
      shaftMeshes.push({ mesh, mat, baseX: spec.x, baseOp: spec.baseOp });
    }

    // ── Distant 3D Neural Constellation Backdrop ──────────────────────────────
    const constellationGroup = new THREE.Group();
    constellationGroup.position.set(0, 1.5, -5.8);
    scene.add(constellationGroup);

    const nodeCoords: THREE.Vector3[] = [];
    const nodeCount = isMobileViewport ? 16 : 24;
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 1.4 - Math.PI * 0.7;
      const dist = 3.2 + ((i * 37) % 10) * 0.32;
      const ny = ((i * 53) % 10) * 0.42 - 1.2;
      nodeCoords.push(
        new THREE.Vector3(
          Math.sin(angle) * dist * 1.45,
          ny,
          -Math.cos(angle) * 1.6 - (i % 3) * 0.8
        )
      );
    }

    const constellationPtsPos = new Float32Array(nodeCount * 3);
    nodeCoords.forEach((v, idx) => {
      constellationPtsPos[idx * 3] = v.x;
      constellationPtsPos[idx * 3 + 1] = v.y;
      constellationPtsPos[idx * 3 + 2] = v.z;
    });

    const constellationPtsGeo = trackGeo(new THREE.BufferGeometry());
    constellationPtsGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(constellationPtsPos, 3)
    );
    const constellationDotTex = trackTex(createStarTexture(false));
    const constellationPtsMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.14,
        map: constellationDotTex,
        color: 0xa5c8f0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const constellationPoints = new THREE.Points(
      constellationPtsGeo,
      constellationPtsMat
    );
    constellationGroup.add(constellationPoints);

    const edgeVerts: number[] = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodeCoords[i].distanceTo(nodeCoords[j]) < 2.6) {
          edgeVerts.push(
            nodeCoords[i].x,
            nodeCoords[i].y,
            nodeCoords[i].z,
            nodeCoords[j].x,
            nodeCoords[j].y,
            nodeCoords[j].z
          );
        }
      }
    }
    const constellationLinesGeo = trackGeo(new THREE.BufferGeometry());
    constellationLinesGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(edgeVerts, 3)
    );
    const constellationLinesMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x7fa6d4,
        transparent: true,
        opacity: 0,
      })
    );
    const constellationLines = new THREE.LineSegments(
      constellationLinesGeo,
      constellationLinesMat
    );
    constellationGroup.add(constellationLines);

    // ── Procedural Space Black MacBook Pro ────────────────────────────────────
    const W = 3.55;
    const D = 2.48;
    const baseH = 0.092;
    const lidH = 0.036;
    const cornerR = 0.13;
    const rubberClearance = 0.018;
    const baseTopY = rubberClearance + baseH + 0.018;

    const macbookGroup = new THREE.Group();
    scene.add(macbookGroup);

    const spaceBlackMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x151922,
        metalness: 0.88,
        roughness: 0.28,
      })
    );
    const darkAnodizedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0a0d12,
        metalness: 0.42,
        roughness: 0.6,
      })
    );

    const baseShape = createRoundedRectShape(W, D, cornerR);
    const baseGeo = trackGeo(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: baseH,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 3,
        curveSegments: 16,
      })
    );
    const baseMesh = new THREE.Mesh(baseGeo, spaceBlackMat);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.position.set(0, rubberClearance + baseH + 0.006, 0);
    macbookGroup.add(baseMesh);

    const notchLipGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.028, 0.04));
    const notchLip = new THREE.Mesh(notchLipGeo, darkAnodizedMat);
    notchLip.position.set(0, baseTopY - 0.018, D / 2 - 0.006);
    macbookGroup.add(notchLip);

    // Recessed Matte Obsidian Keyboard Well
    const kbWellW = 2.86;
    const kbWellD = 1.08;
    const kbWellZ = -0.34;
    const kbWellGeo = trackGeo(new THREE.BoxGeometry(kbWellW, 0.006, kbWellD));
    const kbWellMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x05070a,
        roughness: 0.82,
        metalness: 0.12,
      })
    );
    const kbWell = new THREE.Mesh(kbWellGeo, kbWellMat);
    kbWell.position.set(0, baseTopY + 0.001, kbWellZ);
    macbookGroup.add(kbWell);

    // Side Speaker Grille Strips flanking left & right edges of keyboard well
    const speakerTex = trackTex(createSpeakerGrilleTexture());
    const speakerGeo = trackGeo(new THREE.PlaneGeometry(0.22, 1.54));
    const speakerMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: speakerTex,
        roughness: 0.72,
        metalness: 0.25,
      })
    );
    const leftSpeaker = new THREE.Mesh(speakerGeo, speakerMat);
    leftSpeaker.rotation.x = -Math.PI / 2;
    leftSpeaker.position.set(-1.585, baseTopY + 0.0016, -0.26);
    macbookGroup.add(leftSpeaker);

    const rightSpeaker = new THREE.Mesh(speakerGeo, speakerMat);
    rightSpeaker.rotation.x = -Math.PI / 2;
    rightSpeaker.position.set(1.585, baseTopY + 0.0016, -0.26);
    macbookGroup.add(rightSpeaker);

    // Subtle Pure-White Backlit Seam Diffuser recessed under keycaps (NOT bright blue)
    const kbDiffuserGeo = trackGeo(
      new THREE.PlaneGeometry(kbWellW - 0.08, kbWellD - 0.08)
    );
    const kbDiffuserMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf4f8ff,
        transparent: true,
        opacity: 0,
      })
    );
    const kbDiffuser = new THREE.Mesh(kbDiffuserGeo, kbDiffuserMat);
    kbDiffuser.rotation.x = -Math.PI / 2;
    kbDiffuser.position.set(0, baseTopY + 0.0044, kbWellZ);
    macbookGroup.add(kbDiffuser);

    // Authentic Matte Jet-Black Physical Keycaps (ZERO emissive glow on key bodies)
    const keycapMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x090b0f,
        roughness: 0.5,
        metalness: 0.14,
      })
    );
    const unitKeyGeo = trackGeo(new THREE.BoxGeometry(1, 0.011, 1));
    const keySpecs = buildMacBookKeyboardLayout(kbWellW, kbWellD, kbWellZ);

    const keysInstanced = new THREE.InstancedMesh(
      unitKeyGeo,
      keycapMat,
      keySpecs.length
    );
    const dummy = new THREE.Object3D();
    keySpecs.forEach((k, idx) => {
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(k.x, baseTopY + 0.0095, k.z);
      dummy.scale.set(k.w, 1, k.d);
      dummy.updateMatrix();
      keysInstanced.setMatrixAt(idx, dummy.matrix);
    });
    keysInstanced.instanceMatrix.needsUpdate = true;
    macbookGroup.add(keysInstanced);

    // High-Resolution Pure-White Key Legends Overlay Plane flush atop keycaps
    const kbLegendCanvas = document.createElement("canvas");
    kbLegendCanvas.width = 2048;
    kbLegendCanvas.height = 768;
    const kbLegendCtx = kbLegendCanvas.getContext("2d");
    const kbLegendTex = trackTex(new THREE.CanvasTexture(kbLegendCanvas));
    kbLegendTex.colorSpace = THREE.SRGBColorSpace;
    kbLegendTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    kbLegendTex.needsUpdate = true;

    const kbLegendGeo = trackGeo(new THREE.PlaneGeometry(kbWellW, kbWellD));
    const kbLegendMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: kbLegendTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const kbLegendMesh = new THREE.Mesh(kbLegendGeo, kbLegendMat);
    kbLegendMesh.rotation.x = -Math.PI / 2;
    kbLegendMesh.position.set(0, baseTopY + 0.0156, kbWellZ);
    macbookGroup.add(kbLegendMesh);

    // Sleek Matte Obsidian Force Touch Glass Trackpad (whisper-thin bevel)
    const tpGeo = trackGeo(new THREE.BoxGeometry(1.44, 0.004, 0.88));
    const tpMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0c1017,
        metalness: 0.45,
        roughness: 0.24,
      })
    );
    const trackpad = new THREE.Mesh(tpGeo, tpMat);
    trackpad.position.set(0, baseTopY + 0.002, 0.68);
    macbookGroup.add(trackpad);

    const tpRimGeo = trackGeo(new THREE.EdgesGeometry(tpGeo));
    const tpRimMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x8a9fb8,
        transparent: true,
        opacity: 0.14,
      })
    );
    const tpRim = new THREE.LineSegments(tpRimGeo, tpRimMat);
    tpRim.position.copy(trackpad.position);
    macbookGroup.add(tpRim);

    const hingeZ = -D / 2 + 0.03;
    const hingeGeo = trackGeo(
      new THREE.CylinderGeometry(0.036, 0.036, 2.55, 20)
    );
    const hinge = new THREE.Mesh(hingeGeo, darkAnodizedMat);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, baseTopY + 0.008, hingeZ);
    macbookGroup.add(hinge);

    // ── Hinged Display Lid Pivot ──────────────────────────────────────────────
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, baseTopY + 0.018, hingeZ);
    macbookGroup.add(lidPivot);

    const lidShape = createRoundedRectShape(W, D, cornerR);
    const lidGeo = trackGeo(
      new THREE.ExtrudeGeometry(lidShape, {
        depth: lidH,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
        curveSegments: 16,
      })
    );
    const lidMesh = new THREE.Mesh(lidGeo, spaceBlackMat);
    lidMesh.rotation.x = Math.PI / 2;
    lidMesh.position.set(0, lidH + 0.008, D / 2 - 0.03);
    lidPivot.add(lidMesh);

    const emblemTex = trackTex(createEmblemTexture());
    const emblemGeo = trackGeo(new THREE.PlaneGeometry(0.56, 0.56));
    const emblemMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: emblemTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    const emblem = new THREE.Mesh(emblemGeo, emblemMat);
    emblem.rotation.x = -Math.PI / 2;
    emblem.position.set(0, lidH + 0.017, D / 2 - 0.03);
    lidPivot.add(emblem);

    const bezelW = W - 0.07;
    const bezelD = D - 0.08;
    const bezelGeo = trackGeo(new THREE.PlaneGeometry(bezelW, bezelD));
    const bezelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x05070b,
        roughness: 0.3,
        metalness: 0.16,
      })
    );
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.rotation.x = Math.PI / 2;
    bezelMesh.position.set(0, -0.001, D / 2 - 0.03);
    lidPivot.add(bezelMesh);

    // Anti-glare OLED Display Material (high roughness=0.95, metalness=0 -> ZERO off-center glare blobs!)
    const screenW = W - 0.15;
    const screenD = screenW * (1200 / 1920);
    const screenCenterZ = D - 0.095 - screenD / 2;

    const portraitImg = new window.Image();
    portraitImg.crossOrigin = "anonymous";

    const heroPreviewCanvas = createHeroPreviewCanvas(portraitImg);
    const liveScreenCanvas = document.createElement("canvas");
    liveScreenCanvas.width = 1920;
    liveScreenCanvas.height = 1200;
    const liveScreenCtx = liveScreenCanvas.getContext("2d");
    if (liveScreenCtx) {
      liveScreenCtx.fillStyle = "#040B14";
      liveScreenCtx.fillRect(0, 0, 1920, 1200);
    }

    const screenTex = trackTex(new THREE.CanvasTexture(liveScreenCanvas));
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    screenTex.needsUpdate = true;

    const screenGeo = trackGeo(new THREE.PlaneGeometry(screenW, screenD));
    const screenMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0,
        roughness: 0.95,
        metalness: 0,
      })
    );
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.rotation.x = Math.PI / 2;
    screenMesh.position.set(0, -0.003, screenCenterZ);
    lidPivot.add(screenMesh);

    const notchGeo = trackGeo(new THREE.PlaneGeometry(0.42, 0.065));
    const notchMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x04060a }));
    const notchMesh = new THREE.Mesh(notchGeo, notchMat);
    notchMesh.rotation.x = Math.PI / 2;
    notchMesh.position.set(0, -0.004, screenCenterZ + screenD / 2 - 0.032);
    lidPivot.add(notchMesh);

    const camDotGeo = trackGeo(new THREE.CircleGeometry(0.011, 12));
    const camDotMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x7fa6d4 }));
    const camDot = new THREE.Mesh(camDotGeo, camDotMat);
    camDot.rotation.x = Math.PI / 2;
    camDot.position.set(0, -0.0045, screenCenterZ + screenD / 2 - 0.032);
    lidPivot.add(camDot);

    // ── Holographic AI Halo Rings with Orbital Light-Comets ──────────────────
    const haloGroup = new THREE.Group();
    haloGroup.position.set(0, 1.15, -0.35);
    scene.add(haloGroup);

    const haloRadius1 = 2.68;
    const haloGeo1 = trackGeo(new THREE.TorusGeometry(haloRadius1, 0.0055, 8, 96));
    const haloMat1 = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xa5c8f0,
        transparent: true,
        opacity: 0,
      })
    );
    const haloRing1 = new THREE.Mesh(haloGeo1, haloMat1);
    haloRing1.rotation.set(0.32, -0.25, 0.12);
    haloGroup.add(haloRing1);

    // Luminous Orbital Comet 1 attached directly to haloRing1 plane
    const cometCoreGeo = trackGeo(new THREE.SphereGeometry(0.032, 12, 12));
    const cometCoreMat1 = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6f2ff,
        transparent: true,
        opacity: 0,
      })
    );
    const cometCore1 = new THREE.Mesh(cometCoreGeo, cometCoreMat1);
    haloRing1.add(cometCore1);

    const cometTrailArcGeo1 = trackGeo(
      new THREE.TorusGeometry(haloRadius1, 0.011, 6, 28, 0.36)
    );
    const cometTrailMat1 = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xa5c8f0,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      })
    );
    const cometTrail1 = new THREE.Mesh(cometTrailArcGeo1, cometTrailMat1);
    haloRing1.add(cometTrail1);

    const haloRadius2 = 3.18;
    const haloGeo2 = trackGeo(new THREE.TorusGeometry(haloRadius2, 0.0045, 8, 104));
    const haloMat2 = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xcbe2fc,
        transparent: true,
        opacity: 0,
      })
    );
    const haloRing2 = new THREE.Mesh(haloGeo2, haloMat2);
    haloRing2.rotation.set(-0.48, 0.35, -0.18);
    haloGroup.add(haloRing2);

    const cometCoreMat2 = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xcbe2fc,
        transparent: true,
        opacity: 0,
      })
    );
    const cometCore2 = new THREE.Mesh(cometCoreGeo, cometCoreMat2);
    haloRing2.add(cometCore2);

    const cometTrailArcGeo2 = trackGeo(
      new THREE.TorusGeometry(haloRadius2, 0.009, 6, 28, 0.3)
    );
    const cometTrailMat2 = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xcbe2fc,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      })
    );
    const cometTrail2 = new THREE.Mesh(cometTrailArcGeo2, cometTrailMat2);
    haloRing2.add(cometTrail2);

    // ── Multi-Depth Starlight & Soft Foreground Bokeh Dust ───────────────────
    const farCount = isMobileViewport ? 32 : 64;
    const farPositions = new Float32Array(farCount * 3);
    const farMeta: { angle: number; radius: number; y: number; speedA: number; speedY: number }[] = [];
    for (let i = 0; i < farCount; i++) {
      const angle = (i / farCount) * Math.PI * 2 + (i % 7) * 0.29;
      const radius = 3.4 + ((i * 61) % 100) * 0.052;
      const y = -0.2 + ((i * 43) % 100) * 0.048;
      farMeta.push({
        angle,
        radius,
        y,
        speedA: (i % 2 === 0 ? 1 : -1) * (0.04 + (i % 5) * 0.01),
        speedY: 0.08 + (i % 6) * 0.012,
      });
      farPositions[i * 3] = Math.cos(angle) * radius;
      farPositions[i * 3 + 1] = y;
      farPositions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const farStarsGeo = trackGeo(new THREE.BufferGeometry());
    farStarsGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(farPositions, 3)
    );
    const farStarTex = trackTex(createStarTexture(false));
    const farStarsMat = trackMat(
      new THREE.PointsMaterial({
        size: isMobileViewport ? 0.055 : 0.048,
        map: farStarTex,
        color: 0xa5c8f0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const farStarsPoints = new THREE.Points(farStarsGeo, farStarsMat);
    scene.add(farStarsPoints);

    const bokehCount = isMobileViewport ? 20 : 40;
    const bokehPositions = new Float32Array(bokehCount * 3);
    const bokehMeta: { angle: number; radius: number; y: number; speedA: number; speedY: number }[] = [];
    for (let i = 0; i < bokehCount; i++) {
      const angle = (i / bokehCount) * Math.PI * 2 + (i % 5) * 0.41;
      const radius = 1.9 + ((i * 71) % 100) * 0.024;
      const y = 0.15 + ((i * 39) % 100) * 0.025;
      bokehMeta.push({
        angle,
        radius,
        y,
        speedA: (i % 2 === 0 ? 1 : -1) * (0.09 + (i % 7) * 0.015),
        speedY: 0.15 + (i % 8) * 0.016,
      });
      bokehPositions[i * 3] = Math.cos(angle) * radius;
      bokehPositions[i * 3 + 1] = y;
      bokehPositions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const bokehGeo = trackGeo(new THREE.BufferGeometry());
    bokehGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(bokehPositions, 3)
    );
    const bokehTex = trackTex(createStarTexture(true));
    const bokehMat = trackMat(
      new THREE.PointsMaterial({
        size: isMobileViewport ? 0.17 : 0.15,
        map: bokehTex,
        color: 0xcbe2fc,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
    scene.add(bokehPoints);

    // ── Responsive Camera Parameters ──────────────────────────────────────────
    let currentAspect = width / height;
    let baseFov = 36;
    const updateCameraSizing = (w: number, h: number) => {
      currentAspect = w / Math.max(h, 1);
      const isPortrait = currentAspect < 1;
      baseFov = isPortrait
        ? 40 + (1 - Math.max(currentAspect, 0.46)) * 18
        : 36;
      camera.fov = baseFov;
      camera.aspect = currentAspect;
      camera.updateProjectionMatrix();
    };
    updateCameraSizing(width, height);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      updateCameraSizing(w, h);
    };
    window.addEventListener("resize", handleResize);

    // ── 4-Stage Choreographed 7.0s Animation Loop ─────────────────────────────
    const targetOpenRad = THREE.MathUtils.degToRad(106);
    const screenWorldCenter = new THREE.Vector3();
    const screenWorldNormal = new THREE.Vector3();
    const screenQuat = new THREE.Quaternion();
    const orbitPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    const zoomStartPos = new THREE.Vector3();
    const zoomEndPos = new THREE.Vector3();

    let lastRenderedBootBucket = -1;
    let lastRenderedKeyWaveBucket = -1;
    let bootCompleted = false;
    const startTime = performance.now();
    let rafId: number | null = null;
    let isDisposed = false;

    const refreshPortraitPreview = () => {
      if (isDisposed) return;
      createHeroPreviewCanvas(portraitImg, heroPreviewCanvas);
      if (liveScreenCtx && lastRenderedBootBucket >= 0) {
        const bootT = bootCompleted ? 1 : lastRenderedBootBucket / 45;
        renderDynamicScreenBoot(liveScreenCtx, heroPreviewCanvas, bootT);
        screenTex.needsUpdate = true;
      }
    };
    portraitImg.onload = refreshPortraitPreview;
    portraitImg.onerror = () => {
      // Dark Obsidian fallback already rendered inside heroPreviewCanvas
    };
    portraitImg.src = "/images/mine.png";
    if (portraitImg.complete && portraitImg.naturalWidth > 0) {
      refreshPortraitPreview();
    }

    const tick = (now: number) => {
      if (isDisposed) return;

      const elapsed = now - startTime;
      const elapsedSec = elapsed / 1000;
      const u = clamp01(elapsed / TOTAL_DURATION_MS);

      const isPortrait = currentAspect < 1;
      const mobileScale = isPortrait
        ? Math.max(1.08, 1.4 / Math.max(currentAspect * 1.15, 0.56))
        : 1;

      const caption: IntroStageCaption =
        u < STAGE_1_END + 0.05
          ? "INITIALIZING STUDIO"
          : u < STAGE_3_END - 0.04
          ? "OPENING WORKSPACE"
          : "WELCOME";
      if (onFrameProgressRef.current) {
        onFrameProgressRef.current(u, caption);
      }

      // Fade out ambient studio props before Stage 4 dive-in zoom
      const stage4FadeOut =
        u < STAGE_3_END
          ? 1
          : 1 - easeInOutCubic(clamp01((u - STAGE_3_END) / 0.14));

      // Sweeping overhead Studio Key Light across top lid & chamfered bevels
      if (u < STAGE_2_END) {
        const keySweep = easeInOutCubic(clamp01(u / 0.36));
        keyLight.position.set(
          THREE.MathUtils.lerp(-2.6, 3.3, keySweep),
          THREE.MathUtils.lerp(5.2, 4.9, keySweep),
          THREE.MathUtils.lerp(3.8, 3.5, keySweep)
        );
      }

      // Volumetric Studio Light Shafts gentle breathing & lateral drift
      for (let i = 0; i < shaftMeshes.length; i++) {
        const s = shaftMeshes[i];
        s.mesh.position.x = s.baseX + Math.sin(elapsedSec * 0.7 + i * 1.5) * 0.32;
        s.mat.opacity =
          s.baseOp *
          (0.8 + 0.2 * Math.sin(elapsedSec * 1.1 + i)) *
          stage4FadeOut;
      }

      // Staggered Dual Energy Ripples across Desk Grid
      const pw1 = clamp01((u - 0.12) / 0.36);
      if (pw1 > 0 && pw1 < 1) {
        const sc1 = 0.7 + easeOutCubic(pw1) * 1.95;
        pulseRing1.scale.set(sc1, sc1, 1);
        pulseRingMat1.opacity = Math.sin(pw1 * Math.PI) * 0.34;
      } else {
        pulseRingMat1.opacity = 0;
      }

      const pw2 = clamp01((u - 0.24) / 0.38);
      if (pw2 > 0 && pw2 < 1) {
        const sc2 = 0.7 + easeOutCubic(pw2) * 2.2;
        pulseRing2.scale.set(sc2, sc2, 1);
        pulseRingMat2.opacity = Math.sin(pw2 * Math.PI) * 0.24;
      } else {
        pulseRingMat2.opacity = 0;
      }
      deskGridMat.opacity = 0.42 * stage4FadeOut;

      // Distant 3D Neural Constellation drift & Stage 4 fadeout
      const constFadeIn = easeOutCubic(clamp01(u / 0.24));
      constellationGroup.rotation.y = elapsedSec * 0.045;
      constellationGroup.scale.setScalar(1 + u * 0.08);
      constellationPtsMat.opacity = 0.38 * constFadeIn * stage4FadeOut;
      constellationLinesMat.opacity = 0.16 * constFadeIn * stage4FadeOut;

      // Multi-depth Starlight & Soft Bokeh Dust update
      const farAttr = farStarsGeo.getAttribute(
        "position"
      ) as THREE.BufferAttribute;
      for (let i = 0; i < farCount; i++) {
        const m = farMeta[i];
        const a = m.angle + elapsedSec * m.speedA;
        farAttr.setXYZ(
          i,
          Math.cos(a) * m.radius,
          -0.2 + ((m.y + elapsedSec * m.speedY) % 4.5),
          Math.sin(a) * m.radius
        );
      }
      farAttr.needsUpdate = true;

      const bokehAttr = bokehGeo.getAttribute(
        "position"
      ) as THREE.BufferAttribute;
      for (let i = 0; i < bokehCount; i++) {
        const m = bokehMeta[i];
        const a = m.angle + elapsedSec * m.speedA;
        bokehAttr.setXYZ(
          i,
          Math.cos(a) * m.radius,
          0.15 + ((m.y + elapsedSec * m.speedY) % 2.6),
          Math.sin(a) * m.radius
        );
      }
      bokehAttr.needsUpdate = true;

      const dustFadeIn = easeOutCubic(clamp01(u / 0.2));
      const twinkle = 0.86 + 0.14 * Math.sin(elapsedSec * 3.1);
      farStarsMat.opacity = 0.58 * dustFadeIn * twinkle * stage4FadeOut;
      bokehMat.opacity = 0.32 * dustFadeIn * stage4FadeOut;

      // Holographic Halo Rings + Orbital Light-Comets
      const haloFadeIn = easeOutCubic(clamp01((u - STAGE_1_END) / 0.24));
      const haloVis = haloFadeIn * stage4FadeOut;
      haloMat1.opacity = 0.18 * haloVis;
      haloMat2.opacity = 0.13 * haloVis;
      cometCoreMat1.opacity = 0.92 * haloVis;
      cometTrailMat1.opacity = 0.45 * haloVis;
      cometCoreMat2.opacity = 0.85 * haloVis;
      cometTrailMat2.opacity = 0.38 * haloVis;

      const cometTheta1 = elapsedSec * 1.15;
      cometCore1.position.set(
        Math.cos(cometTheta1) * haloRadius1,
        Math.sin(cometTheta1) * haloRadius1,
        0
      );
      cometTrail1.rotation.z = cometTheta1 - 0.36;

      const cometTheta2 = -elapsedSec * 0.92 + 1.4;
      cometCore2.position.set(
        Math.cos(cometTheta2) * haloRadius2,
        Math.sin(cometTheta2) * haloRadius2,
        0
      );
      cometTrail2.rotation.z = cometTheta2;

      haloRing1.rotation.z += 0.0018;
      haloRing2.rotation.z -= 0.0014;

      // Dynamic Live Screen Boot Texture (Stages 2 -> early Stage 3)
      if (u >= STAGE_1_END && !bootCompleted && liveScreenCtx) {
        const bootT = clamp01(
          (u - STAGE_1_END - 0.04) / (STAGE_3_END - STAGE_1_END - 0.06)
        );
        const bucket = Math.floor(bootT * 45);
        if (bucket !== lastRenderedBootBucket) {
          lastRenderedBootBucket = bucket;
          renderDynamicScreenBoot(liveScreenCtx, heroPreviewCanvas, bootT);
          screenTex.needsUpdate = true;
          if (bootT >= 1) {
            bootCompleted = true;
          }
        }
      }

      // Authentic Pure-White Staggered Keyboard Backlight Wave (Legends & Seams Only)
      if (u >= STAGE_1_END && kbLegendCtx) {
        const kbWaveT = clamp01((u - STAGE_1_END) / (STAGE_2_END - STAGE_1_END));
        const kbBucket = Math.floor(kbWaveT * 30);
        if (kbBucket !== lastRenderedKeyWaveBucket) {
          lastRenderedKeyWaveBucket = kbBucket;
          renderKeyboardLegendsTexture(
            kbLegendCtx,
            keySpecs,
            kbWellW,
            kbWellD,
            kbWellZ,
            kbWaveT
          );
          kbLegendTex.needsUpdate = true;
        }
        const waveEase = easeOutCubic(kbWaveT);
        const kbBreath = 0.94 + 0.06 * Math.sin(elapsedSec * 2.4);
        kbDiffuserMat.opacity = 0.16 * waveEase * kbBreath * stage4FadeOut;
        kbLegendMat.opacity = 0.95 * waveEase * kbBreath * stage4FadeOut;
      }

      // Camera & Lid 4-Stage Choreography
      if (u < STAGE_1_END) {
        const s1 = clamp01(u / STAGE_1_END);
        const s1Ease = easeInOutCubic(s1);
        lidPivot.rotation.x = 0;
        keyLight.intensity = 1.9 + 0.65 * Math.sin(s1 * Math.PI);
        deskGlowMat.opacity = 0.42 + 0.16 * s1Ease;
        emblemMat.opacity = 0.72 + 0.24 * Math.sin(s1 * Math.PI);
        screenMat.emissiveIntensity = 0;
        screenBounceLight.intensity = 0;

        const azimuth = THREE.MathUtils.lerp(-0.68, -0.63, s1Ease);
        const radius = THREE.MathUtils.lerp(5.05, 4.92, s1Ease) * mobileScale;
        const camY = THREE.MathUtils.lerp(1.88, 1.78, s1Ease) * mobileScale;
        camera.position.set(
          Math.sin(azimuth) * radius,
          camY,
          Math.cos(azimuth) * radius
        );
        camera.lookAt(0, 0.16, 0.05);
      } else if (u < STAGE_2_END) {
        const s2 = clamp01((u - STAGE_1_END) / (STAGE_2_END - STAGE_1_END));
        const lidEase = easeInOutQuart(s2);
        const orbitEase = easeInOutCubic(s2);

        lidPivot.rotation.x = -targetOpenRad * lidEase;

        const powerOn = easeOutCubic(clamp01((s2 - 0.1) / 0.5));
        screenMat.emissiveIntensity = 1.05 * powerOn;
        screenBounceLight.intensity = 1.2 * powerOn;
        keyLight.intensity = 2.25 - 0.35 * orbitEase;
        deskGlowMat.opacity = 0.54;

        macbookGroup.updateMatrixWorld(true);
        screenMesh.getWorldPosition(screenWorldCenter);
        screenMesh.getWorldQuaternion(screenQuat);
        screenWorldNormal.set(0, 0, 1).applyQuaternion(screenQuat).normalize();

        const azimuth = THREE.MathUtils.lerp(-0.63, 0, orbitEase);
        const radius =
          THREE.MathUtils.lerp(4.92, 4.08, orbitEase) * mobileScale;
        const camY = THREE.MathUtils.lerp(
          1.78 * mobileScale,
          screenWorldCenter.y + 0.42,
          orbitEase
        );

        orbitPos.set(
          Math.sin(azimuth) * radius,
          camY,
          Math.cos(azimuth) * radius
        );
        camera.position.copy(orbitPos);

        lookTarget.set(0, 0.16, 0.05).lerp(screenWorldCenter, orbitEase);
        camera.lookAt(lookTarget);
      } else if (u < STAGE_3_END) {
        const s3 = clamp01((u - STAGE_2_END) / (STAGE_3_END - STAGE_2_END));
        const heroDrift = easeInOutCubic(s3);

        lidPivot.rotation.x = -targetOpenRad;
        screenMat.emissiveIntensity = 1.05 + 0.06 * heroDrift;
        screenBounceLight.intensity = 1.25;
        keyLight.intensity = 1.95;

        macbookGroup.updateMatrixWorld(true);
        screenMesh.getWorldPosition(screenWorldCenter);
        screenMesh.getWorldQuaternion(screenQuat);
        screenWorldNormal.set(0, 0, 1).applyQuaternion(screenQuat).normalize();

        const radius = THREE.MathUtils.lerp(4.08, 3.88, heroDrift) * mobileScale;
        const driftX = Math.sin(s3 * Math.PI) * 0.08;
        const camY =
          screenWorldCenter.y + THREE.MathUtils.lerp(0.42, 0.56, heroDrift);

        camera.position.set(driftX, camY, radius);
        camera.lookAt(screenWorldCenter);
      } else {
        const s4 = clamp01((u - STAGE_3_END) / (1 - STAGE_3_END));
        const alignEase = easeOutCubic(clamp01(s4 / 0.35));
        const zoomEase = easeInOutQuart(s4);

        lidPivot.rotation.x = -targetOpenRad;
        screenMat.emissiveIntensity = 1.11 + 0.1 * zoomEase;
        screenBounceLight.intensity = 1.25 * (1 - zoomEase * 0.65);

        camera.fov = baseFov + 7 * zoomEase;
        camera.updateProjectionMatrix();

        macbookGroup.updateMatrixWorld(true);
        screenMesh.getWorldPosition(screenWorldCenter);
        screenMesh.getWorldQuaternion(screenQuat);
        screenWorldNormal.set(0, 0, 1).applyQuaternion(screenQuat).normalize();

        const vFovRad = THREE.MathUtils.degToRad(camera.fov);
        const fillDistHeight = (screenD * 0.48) / Math.tan(vFovRad / 2);
        const fillDistWidth =
          (screenW * 0.48) /
          (Math.tan(vFovRad / 2) * Math.max(currentAspect, 0.45));
        const targetFillDist = Math.min(fillDistHeight, fillDistWidth) * 0.93;

        zoomStartPos.set(0, screenWorldCenter.y + 0.56, 3.88 * mobileScale);
        const perpStartPos = screenWorldCenter
          .clone()
          .addScaledVector(screenWorldNormal, 3.65 * mobileScale);
        zoomStartPos.lerp(perpStartPos, alignEase);

        zoomEndPos
          .copy(screenWorldCenter)
          .addScaledVector(screenWorldNormal, targetFillDist);

        camera.position.copy(zoomStartPos).lerp(zoomEndPos, zoomEase);
        camera.lookAt(screenWorldCenter);
      }

      renderer.render(scene, camera);

      if (u >= HANDOVER_PROGRESS && !completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }

      if (u < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      isDisposed = true;
      portraitImg.onload = null;
      portraitImg.onerror = null;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", handleResize);

      keysInstanced.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    />
  );
}
