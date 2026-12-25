"use client";

import { useEffect, useRef } from "react";
import type p5 from "p5";
import { franklin, mono, serif } from "@/app/fonts";
import pkg from "@/package.json";
import { D, H, W, createScene, makeTile } from "./scene";

const STILL = 0.8;
const MAX_PX = 1620;

function skipTranslationFetch() {
  try {
    const key = `${navigator.language}-${pkg.dependencies.p5}`;
    if (!window.localStorage.getItem(key)) window.localStorage.setItem(key, "{}");
  } catch {}
}

export default function HeroLoop({ label }: { label: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fonts = { sans: franklin.style.fontFamily, serif: serif.style.fontFamily, mono: mono.style.fontFamily };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inst: p5 | null = null;
    let cancelled = false;
    let visible = true;
    let elapsed = 0;
    let last: number | null = null;
    let fit = () => {};
    let resizeObs: ResizeObserver | null = null;
    let viewObs: IntersectionObserver | null = null;

    const sync = () => {
      if (!inst) return;
      if (visible && !reduce.matches) {
        inst.loop();
      } else {
        last = null;
        inst.noLoop();
        inst.redraw();
      }
    };

    const start = async () => {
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
        let scene: ReturnType<typeof createScene> | null = null;
        p.setup = () => {
          p.createCanvas(W, H);
          p.pixelDensity(1);
          const ctx = p.drawingContext as CanvasRenderingContext2D;
          const canvas = ctx.canvas;
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", label);
          scene = createScene(ctx, fonts, makeTile());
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
          if (reduce.matches) {
            scene.scene(STILL);
            return;
          }
          const now = performance.now();
          if (last !== null) elapsed += Math.min(now - last, 100);
          last = now;
          scene.scene((elapsed / 1000) % D);
        };
      }, el);
      resizeObs = new ResizeObserver(() => fit());
      resizeObs.observe(el);
      viewObs = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      viewObs.observe(el);
    };

    start();
    reduce.addEventListener("change", sync);

    return () => {
      cancelled = true;
      reduce.removeEventListener("change", sync);
      resizeObs?.disconnect();
      viewObs?.disconnect();
      inst?.remove();
    };
  }, [label]);

  return <div ref={box} className="aspect-[9/8] w-full overflow-hidden bg-paper [&_canvas]:block" />;
}
