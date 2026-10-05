import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { Rect } from "./system";

/* ═════════════════════════════════════════════
   MOTION
   The small pieces of movement shared across the
   OS. Anything that runs on a loop or follows the
   pointer stands down for prefers-reduced-motion;
   entrances are CSS (see .stagger in index.css).
═════════════════════════════════════════════ */

export const EASE_OUT = "cubic-bezier(.22,1,.36,1)";

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Position in a staggered entrance — read by `.stagger > *` in the CSS. */
export const nth = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;

/* ── count-up ──────────────────────────────── */

/** "2+y" → 2, "+y"; "27" → 27, "". Anything without a leading number is left alone. */
function split(value: string | number) {
  const m = /^(\d+)(.*)$/.exec(String(value));
  return m ? { n: Number(m[1]), rest: m[2] } : null;
}

/** A number that ticks up from zero the first time it is shown. A later value
    (a fresh fetch replacing the cached one) climbs from where it stands. */
export function CountUp({ value, ms = 1100, delay = 0 }: { value: string | number; ms?: number; delay?: number }) {
  const parts = split(value);
  const [shown, setShown] = useState(() => (parts && !reduced() ? 0 : parts?.n ?? 0));
  const at = useRef(shown);
  at.current = shown;

  useEffect(() => {
    if (!parts) return;
    if (reduced()) { setShown(parts.n); return; }
    let raf = 0;
    const from = at.current;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / ms));
      /* expo out: most of the climb happens early, the last digits settle */
      const e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      setShown(Math.round(from + (parts.n - from) * e));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parts?.n, ms, delay]);

  /* bare text, not a span: the stat rows style their labels as `span`, and a
     wrapper here would be dressed as a label too */
  if (!parts) return <>{value}</>;
  return <>{shown}{parts.rest}</>;
}

/* ── segmented control ─────────────────────── */

/** A segmented control whose selection slides between options rather than
    jumping. The thumb is placed from offsetLeft/offsetWidth, which are layout
    values — they stay right while the window around it is mid-scale. */
export function Seg<T extends string>({ options, value, onChange, label, render, className = "" }: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  render?: (v: T) => React.ReactNode;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      const btn = host.current?.querySelector<HTMLElement>(`[data-v="${value}"]`);
      if (btn) setThumb({ x: btn.offsetLeft, w: btn.offsetWidth });
    };
    place();
    /* the window can be resized under it */
    const ro = new ResizeObserver(place);
    if (host.current) ro.observe(host.current);
    return () => ro.disconnect();
  }, [value, options]);

  return (
    <div ref={host} className={`seg seg-slide ${className}`} role="group" aria-label={label}>
      {thumb && (
        <span className="seg-thumb" aria-hidden
          style={{ width: thumb.w, transform: `translateX(${thumb.x}px)` }} />
      )}
      {options.map(o => (
        <button key={o} data-v={o} className={value === o ? "on" : ""} aria-pressed={value === o}
          onClick={() => onChange(o)}>
          {render ? render(o) : o}
        </button>
      ))}
    </div>
  );
}

/* ── wallpaper parallax ────────────────────── */

/** The wallpaper drifts a few pixels against the pointer, so the desk reads as
    a surface floating over it. Written to the element's `translate` directly —
    a custom property on the shell would restyle every node under it on each
    pointer move. The CSS transition on `translate` does the smoothing. */
export function useParallax(ref: RefObject<HTMLElement>, on: boolean, depth = { x: 14, y: 10 }) {
  useEffect(() => {
    const el = ref.current;
    if (!on || !el || reduced() || !window.matchMedia("(pointer: fine)").matches) return;

    let raf = 0, nx = 0, ny = 0;
    const onMove = (e: PointerEvent) => {
      nx = (e.clientX / window.innerWidth) * 2 - 1;
      ny = (e.clientY / window.innerHeight) * 2 - 1;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        el.style.translate = `${(-nx * depth.x).toFixed(1)}px ${(-ny * depth.y).toFixed(1)}px`;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      el.style.translate = "";
    };
  }, [ref, on, depth.x, depth.y]);
}

/* ── zoom from a rect ──────────────────────── */

/** Plays `el` growing out of `from` into wherever it already sits. Web
    Animations with no fill: if it never runs, the element is simply in its
    final place — nothing is left half-scaled. */
export function zoomFrom(el: HTMLElement | null, from: Rect | undefined, ms = 380) {
  if (!el || !from || reduced()) return;
  const to = el.getBoundingClientRect();
  if (!to.width || !to.height) return;
  const s = Math.max(from.w / to.width, from.h / to.height);
  const dx = from.x + from.w / 2 - (to.left + to.width / 2);
  const dy = from.y + from.h / 2 - (to.top + to.height / 2);
  el.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.6 },
      { transform: "none", opacity: 1 },
    ],
    { duration: ms, easing: EASE_OUT },
  );
}
