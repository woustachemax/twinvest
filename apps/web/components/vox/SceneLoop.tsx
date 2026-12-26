"use client";

import { useEffect, useRef } from "react";
import type p5 from "p5";
import { franklin, mono, serif } from "@/app/fonts";
import pkg from "@/package.json";
import { makeTile, type SceneFactory } from "./kit";

const MAX_PX = 1620;
const NEAR = "200px";
const tiles = new Map<string, HTMLCanvasElement>();

function tileFor(w: number, h: number) {
  const key = `${w}x${h}`;
  let tile = tiles.get(key);
  if (!tile) {
    tile = makeTile(w, h);
    tiles.set(key, tile);
  }
  return tile;
}

function skipTranslationFetch() {
  try {
    const key = `${navigator.language}-${pkg.dependencies.p5}`;
    if (!window.localStorage.getItem(key)) window.localStorage.setItem(key, "{}");
  } catch {}
}

function frozenTime(duration: number) {
  const raw = new URLSearchParams(window.location.search).get("t");
  if (raw === null || raw.trim() === "") return null;
  const v = Number(raw);
  if (!Number.isFinite(v)) return null;
  return ((v % duration) + duration) % duration;
}

type Props = {
  create: SceneFactory;
  duration: number;
  aspect: [number, number];
  still: number;
  label: string;
};

export default function SceneLoop({ create, duration, aspect, still, label }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [W, H] = aspect;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fonts = { sans: franklin.style.fontFamily, serif: serif.style.fontFamily, mono: mono.style.fontFamily };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frozen = frozenTime(duration);
    let inst: p5 | null = null;
    let cancelled = false;
    let started = false;
    let visible = false;
    let elapsed = 0;
    let last: number | null = null;
    let fit = () => {};
    let resizeObs: ResizeObserver | null = null;
    let nearObs: IntersectionObserver | null = null;
    let viewObs: IntersectionObserver | null = null;

    const animating = () => visible && frozen === null && !reduce.matches;

    const sync = () => {
      if (!inst) return;
      if (animating()) {
        inst.loop();
      } else {
        last = null;
        inst.noLoop();
        inst.redraw();
      }
    };

    const start = async () => {
      if (started) return;
      started = true;
      nearObs?.disconnect();
      skipTranslationFetch();
      const [{ default: P5 }] = await Promise.all([
        import("p5"),
        Promise.all([
          document.fonts.load(`900 40px ${fonts.sans}`),
          document.fonts.load(`italic 600 40px ${fonts.serif}`),
          document.fonts.load(`500 40px ${fonts.mono}`),
          document.fonts.load(`700 40px ${fonts.mono}`),
        ]).catch(() => undefined),
      ]);
      if (cancelled) return;
      inst = new P5((p: p5) => {
        let scene: ReturnType<SceneFactory> | null = null;
        p.setup = () => {
          p.createCanvas(W, H);
          p.pixelDensity(1);
          const ctx = p.drawingContext as CanvasRenderingContext2D;
          const canvas = ctx.canvas;
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", label);
          scene = create(ctx, fonts, tileFor(W, H));
          fit = () => {
            const px = Math.round(Math.min(MAX_PX, el.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
            if (px > 0 && px !== canvas.width) {
              p.resizeCanvas(px, Math.round((px * H) / W), true);
              p.pixelDensity(1);
            }
            canvas.style.width = "100%";
            canvas.style.height = "100%";
            scene?.setScale(canvas.width / W);
            if (!p.isLooping()) p.redraw();
          };
          fit();
          sync();
        };
        p.draw = () => {
          if (!scene) return;
          if (frozen !== null) {
            scene.scene(frozen);
            return;
          }
          if (reduce.matches) {
            scene.scene(still);
            return;
          }
          const now = performance.now();
          if (last !== null) elapsed += Math.min(now - last, 100);
          last = now;
          scene.scene((elapsed / 1000) % duration);
        };
      }, el);
      resizeObs = new ResizeObserver(() => fit());
      resizeObs.observe(el);
    };

    viewObs = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    viewObs.observe(el);

    if (frozen !== null) {
      start();
    } else {
      nearObs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) start();
        },
        { rootMargin: NEAR },
      );
      nearObs.observe(el);
    }
    reduce.addEventListener("change", sync);

    return () => {
      cancelled = true;
      reduce.removeEventListener("change", sync);
      resizeObs?.disconnect();
      nearObs?.disconnect();
      viewObs?.disconnect();
      inst?.remove();
    };
  }, [create, duration, W, H, still, label]);

  return (
    <div
      ref={box}
      style={{ aspectRatio: `${W} / ${H}` }}
      className="w-full overflow-hidden bg-paper [&_canvas]:block"
    />
  );
}
