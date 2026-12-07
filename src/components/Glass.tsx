import { lazy, Suspense, type CSSProperties, type ReactNode } from "react";

// liquid-glass-react rendert die Verzerrung über backdrop-filter: url(#svg-filter).
// Das kann nur Chromium. Safari (WebKit) und Firefox parsen es teils, zeigen aber nichts.
// Feature-Check statt User-Agent:
//  - backdrop-filter mit url() muss als gültig gelten
//  - WebKit erkennt man an -webkit-backdrop-filter (Chromium kennt das Präfix nicht)
//  - Gecko erkennt man an -moz-appearance
function detectLiquid(): boolean {
  if (typeof CSS === "undefined" || !CSS.supports) return false;
  const urlOk = CSS.supports("backdrop-filter", "url(#a)");
  const webkit = CSS.supports("-webkit-backdrop-filter", "blur(1px)");
  const gecko = CSS.supports("-moz-appearance", "none");
  const reduced = matchMedia("(prefers-reduced-transparency: reduce)").matches;
  return urlOk && !webkit && !gecko && !reduced;
}

export const LIQUID = typeof window !== "undefined" && detectLiquid();
if (typeof document !== "undefined") document.documentElement.dataset.glass = LIQUID ? "liquid" : "css";

const LiquidGlass = lazy(() => import("liquid-glass-react"));

type Props = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  as?: "div" | "section" | "nav";
  /** Echte Liquid-Glass-Verzerrung in Chromium. Nur für schwebende Elemente mit fester Höhe. */
  liquid?: { radius: number; height: number };
};

export function Glass({ children, className = "", style, as: Tag = "div", liquid }: Props) {
  if (liquid && LIQUID) {
    // liquid-glass-react zentriert sich selbst mit translate(-50%,-50%).
    // Darum ein Halter mit fester Höhe, in dem das Glas mittig sitzt.
    return (
      <Tag className={`glass-holder ${className}`} style={{ ...style, height: liquid.height }}>
        <Suspense fallback={<div className="gl">{children}</div>}>
          <LiquidGlass
            displacementScale={28}
            blurAmount={0.08}
            saturation={150}
            aberrationIntensity={0.6}
            elasticity={0}
            cornerRadius={liquid.radius}
            padding="0"
            style={{ position: "absolute", top: "50%", left: "50%" }}
          >
            {children}
          </LiquidGlass>
        </Suspense>
      </Tag>
    );
  }
  return (
    <Tag className={`gl ${className}`} style={style}>
      {children}
    </Tag>
  );
}
