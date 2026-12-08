"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/*
 * Scroll reveal, marketing surfaces only. Fires once per element.
 * Which elements reveal is decided in CSS (see "reveal" in globals.css); this
 * only observes them, sets a per-sibling delay that shrinks as the group goes
 * on (non-uniform stagger), and marks them visible.
 */
const TARGETS = [
  "main .shell > .meta", "main .shell > .display", "main .shell > .lead", "main .shell > .page-title",
  ".grid3 > *", ".project-grid > *", ".plan-grid > *", ".guarantee-grid > *", ".process-grid > *",
  ".service-group", ".faq details", ".table-wrap", ".founder", ".truths > li", ".stat-strip > div", ".problem-grid > *"
].join(",");
const STEPS = [0, 90, 160, 215, 255, 285, 305];

export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    (window as unknown as { __rvok?: boolean }).__rvok = true;
    const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter(el => !el.closest(".hero-home"));
    const io = new IntersectionObserver(entries => {
      const batch = entries.filter(e => e.isIntersecting).map(e => e.target as HTMLElement);
      batch.forEach((el, i) => {
        el.style.setProperty("--rd", `${STEPS[Math.min(i, STEPS.length - 1)]}ms`);
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(el => { if (!el.classList.contains("in")) io.observe(el); });
    root.classList.add("rv");
    return () => io.disconnect();
  }, [pathname]);
  return null;
}

/*
 * Hero background: a field of square blocks. A soft trail of blocks lights up
 * under the pointer and a few blink on their own. Decorative only: paused
 * off-screen and when the tab is hidden, static under reduced motion, pointer
 * trail only on fine pointers.
 */
export function PixelField({ cell = 28 }: { cell?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let w = 0, h = 0, cols = 0, rows = 0, dpr = 1, raf = 0, visible = true, last = 0;
    let heat = new Float32Array(0);
    const mouse = { x: -1e4, y: -1e4, active: false };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      cols = Math.ceil(w / cell); rows = Math.ceil(h / cell);
      heat = new Float32Array(cols * rows);
      draw(0);
    };

    const draw = (dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const decay = Math.min(1, dt / 900);
      if (!reduce) {
        // ambient blinks
        if (Math.random() < 0.35) { const i = (Math.random() * heat.length) | 0; heat[i] = Math.max(heat[i], 0.55 + Math.random() * 0.4); }
        if (mouse.active) {
          const cx = Math.floor(mouse.x / cell), cy = Math.floor(mouse.y / cell);
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
            const d = Math.hypot(dx, dy); if (d > 2.3) continue;
            const v = 1 - d / 2.6; const i = y * cols + x; heat[i] = Math.max(heat[i], v);
          }
        }
      }
      const s = cell - 4;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = y * cols + x; const v = heat[i];
        const px = x * cell + 2, py = y * cell + 2;
        if (v > 0.02) {
          ctx.fillStyle = `rgba(255,229,1,${(v * 0.9).toFixed(3)})`;
          ctx.fillRect(px, py, s, s);
          heat[i] = Math.max(0, v - decay);
        } else {
          ctx.fillStyle = "rgba(255,255,255,0.055)";
          ctx.fillRect(px + s / 2 - 1, py + s / 2 - 1, 2, 2);
        }
      }
    };

    const loop = (t: number) => {
      raf = 0; if (!visible || document.hidden) return;
      const dt = last ? Math.min(64, t - last) : 16; last = t;
      draw(dt); raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!reduce && !raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };

    const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = mouse.y >= 0 && mouse.y <= r.height; };
    const onLeave = () => { mouse.active = false; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    const ro = new ResizeObserver(resize);
    const onVis = () => start();

    ro.observe(canvas); io.observe(canvas); resize(); start();
    if (fine && !reduce) { window.addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("pointerleave", onLeave); }
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", onMove); document.removeEventListener("pointerleave", onLeave); document.removeEventListener("visibilitychange", onVis); };
  }, [cell]);
  return <canvas ref={ref} className="pixel-field" aria-hidden="true" />;
}
