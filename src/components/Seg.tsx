import { useLayoutEffect, useRef, useState } from "react";

type Opt<T extends string> = { v: T; label: string };

// iOS-Segmented-Control mit gleitendem Daumen
export function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  className = "",
  disabled,
}: {
  options: Opt<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: "sm" | "md";
  className?: string;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const idx = options.findIndex((o) => o.v === value);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const b = el.querySelectorAll<HTMLButtonElement>("button")[idx];
      setThumb(b ? { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight } : null);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [idx, options.length]);

  return (
    <div ref={ref} className={`seg seg-${size} ${className}`} role="radiogroup" aria-label={label}>
      {thumb && <span className="seg-thumb" style={{ transform: `translate(${thumb.x}px,${thumb.y}px)`, width: thumb.w, height: thumb.h }} />}
      {options.map((o, i) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={o.v === value}
          className={o.v === value ? "on" : ""}
          disabled={disabled}
          // Radiogruppe: nur das gewählte Segment ist per Tab erreichbar, Pfeiltasten wechseln
          tabIndex={i === (idx < 0 ? 0 : idx) ? 0 : -1}
          onKeyDown={(e) => {
            const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
            if (!d) return;
            e.preventDefault();
            const n = (i + d + options.length) % options.length;
            onChange(options[n].v);
            requestAnimationFrame(() => ref.current?.querySelectorAll<HTMLButtonElement>("button")[n]?.focus());
          }}
          onClick={() => o.v !== value && onChange(o.v)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
