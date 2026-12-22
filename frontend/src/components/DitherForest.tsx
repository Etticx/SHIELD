"use client";

// Still, muted version of the landing page's dithered random forest
// (public/landing/index.html, which is a static page and cannot share this code).

import { useEffect, useRef } from "react";

const CELL = 3;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
// Warm greys for the trees; only the strongest nodes reach yellow.
const PALETTE = ["#FCFAF8", "#F4EFE6", "#ECE4D4", "#E4DCCD", "#DAD2C4", "#CFC6B7", "#C4BAAA", "#B8AE9D", "#ABA08E", "#EBCB4A", "#FFD100"];

type Point = [number, number];
interface Layer { ground: number; height: number; spacing: number; offset: number; seed: number; dim: number }

// Units are canvas heights.
const NEAR: Layer = { ground: 0.95, height: 0.76, spacing: 0.56, offset: 0.12, seed: 0, dim: 1 };
const FAR: Layer = { ground: 0.86, height: 0.42, spacing: 0.34, offset: 0.1, seed: 2, dim: 0.5 };

const hash = (a: number, b: number) => {
  let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const distToSegment = (x: number, y: number, [ax, ay]: Point, [bx, by]: Point) => {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};

/** Shade (0-1) of one decision tree at a point, or -1 where it is empty. */
function tree(x: number, y: number, k: number, cx: number, ground: number, H: number): number {
  if (Math.abs(x - cx) > 0.5 * H || y > ground + 0.01 || y < ground - H) return -1;
  const root: Point = [cx, ground - 0.28 * H];
  const splits: Point[] = [[cx - 0.27 * H, ground - 0.58 * H], [cx + 0.27 * H, ground - 0.58 * H]];
  const leaves = splits.flatMap(([sx]): Point[] => [[sx - 0.14 * H, ground - 0.88 * H], [sx + 0.14 * H, ground - 0.88 * H]]);
  const branch = 0.014 * H;

  for (let i = 0; i < 4; i++) {
    const d = Math.hypot(x - leaves[i][0], y - leaves[i][1]);
    if (d < 0.07 * H) return hash(k, i) < 0.3 ? (d < 0.045 * H ? 1 : 0.85) : d < 0.045 * H ? 0.5 : 0.38;
  }
  for (const n of [root, ...splits]) {
    const d = Math.hypot(x - n[0], y - n[1]);
    if (d < 0.055 * H) return d < 0.03 * H ? 0.95 : 0.7;
  }
  if (distToSegment(x, y, [cx, ground], root) < branch * 1.6) return 0.8;
  if (splits.some((s) => distToSegment(x, y, root, s) < branch)) return 0.55;
  if (leaves.some((l, i) => distToSegment(x, y, splits[i >> 1], l) < branch)) return 0.5;
  return -1;
}

function forest(x: number, y: number, o: Layer): number {
  const groundAt = (gx: number) => o.ground + 0.025 * Math.sin(gx * 1.7 + o.seed);
  const depth = y - groundAt(x);
  if (depth > 0) return (depth < 0.008 ? 0.55 : 0.13 + 0.1 * Math.sin(x * 9 + y * 30)) * o.dim;
  const nearest = Math.round((x - o.offset) / o.spacing);
  for (let k = nearest - 1; k <= nearest + 1; k++) {
    const cx = o.offset + k * o.spacing + (hash(k, o.seed * 10) - 0.5) * o.spacing * 0.35;
    const v = tree(x, y, k, cx, groundAt(cx), o.height * (0.78 + 0.4 * hash(k, 3)));
    if (v >= 0) return v * o.dim;
  }
  return -1;
}

function draw(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!ctx || !w || !h) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(w * dpr); // also clears the canvas
  canvas.height = Math.round(h * dpr);
  ctx.scale(dpr, dpr);
  for (let r = 0; r * CELL < h; r++) {
    for (let c = 0; c * CELL < w; c++) {
      const x = ((c + 0.5) * CELL) / h, y = ((r + 0.5) * CELL) / h;
      const near = forest(x, y, NEAR);
      const level = (near >= 0 ? near : forest(x, y, FAR)) * (PALETTE.length - 1);
      if (level < 0) continue;
      const base = Math.floor(level);
      const shade = Math.min(PALETTE.length - 1, base + (level - base > BAYER[(r & 3) * 4 + (c & 3)] ? 1 : 0));
      if (!shade) continue;
      ctx.fillStyle = PALETTE[shade];
      ctx.fillRect(c * CELL, r * CELL, CELL - 1, CELL - 1);
    }
  }
}

export default function DitherForest({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => draw(canvas)); // fires once on observe
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
