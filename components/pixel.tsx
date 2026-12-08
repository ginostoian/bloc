import type { CSSProperties } from "react";

/* Bloc's mark: a 3x3 grid of blocks, one missing, one "placed". Built from squares, like the name. */
const MARK = ["110", "101", "111"];
export function PixelMark({ size = 22, className }: { size?: number; className?: string }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 3 3" aria-hidden="true" shapeRendering="crispEdges">
    {MARK.flatMap((row, y) => row.split("").map((c, x) => c === "1" ? <rect key={`${x}${y}`} x={x + 0.08} y={y + 0.08} width={0.84} height={0.84} fill={x === 2 && y === 0 ? "transparent" : "currentColor"} /> : null))}
    <rect x={2.08} y={0.08} width={0.84} height={0.84} fill="var(--accent)" />
  </svg>;
}

/* 5x7 bitmap glyphs for the footer wordmark. */
const GLYPHS: Record<string, string[]> = {
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  ".": ["00000", "00000", "00000", "00000", "00000", "00000", "10000"]
};

/* Deterministic pseudo-random so server and client render the same delays. */
const rand = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

export function PixelWord({ text, className, label }: { text: string; className?: string; label?: string }) {
  const chars = text.toUpperCase().split("").filter(c => GLYPHS[c]);
  const widths = chars.map(c => (c === "." ? 1 : 5));
  const total = widths.reduce((a, b) => a + b, 0) + (chars.length - 1);
  let ox = 0; let n = 0;
  const rects: React.ReactNode[] = [];
  chars.forEach((c, ci) => {
    GLYPHS[c].forEach((row, y) => row.split("").forEach((bit, x) => {
      if (bit === "1") { n++; rects.push(<rect key={`${ci}-${x}-${y}`} x={ox + x + 0.06} y={y + 0.06} width={0.88} height={0.88} style={{ "--d": `${Math.round(rand(n) * 420)}ms` } as CSSProperties} className={c === "." ? "dot" : undefined} />); }
    }));
    ox += widths[ci] + 1;
  });
  return <svg className={className} viewBox={`0 0 ${total} 7`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} shapeRendering="crispEdges">{rects}</svg>;
}

/* Small pixel icons for the problem cards. 9x9 bitmaps. */
const ICONS: Record<string, string[]> = {
  layers: ["000111000", "001101100", "011000110", "110000011", "011000110", "001101100", "100111001", "011000110", "000111000"],
  chat: ["111111111", "100000001", "101101101", "100000001", "100000001", "111111111", "000110000", "001100000", "011000000"],
  bolt: ["000001110", "000011100", "000111000", "001111110", "011111100", "000011000", "000110000", "001100000", "011000000"]
};
export function PixelIcon({ name, className }: { name: keyof typeof ICONS | string; className?: string }) {
  const grid = ICONS[name] || ICONS.layers;
  return <svg className={className} viewBox="0 0 9 9" aria-hidden="true" shapeRendering="crispEdges">{grid.flatMap((row, y) => row.split("").map((b, x) => b === "1" ? <rect key={`${x}-${y}`} x={x + 0.1} y={y + 0.1} width={0.8} height={0.8} style={{ "--d": `${(x + y) * 28}ms` } as CSSProperties} /> : null))}</svg>;
}

/* Tilted yellow band with a serif ticker. Constant motion, linear, paused under reduced motion. */
export function Ticker({ items, tilt = -2 }: { items: string[]; tilt?: number }) {
  const set = <div className="ticker-set">{items.map(i => <span key={i}>{i}<i aria-hidden="true" /></span>)}</div>;
  return <div className="ticker" style={{ "--tilt": `${tilt}deg` } as CSSProperties}><div className="ticker-track"><div>{set}</div><div aria-hidden="true">{set}</div></div></div>;
}

/* Square arrow chip used inside primary buttons. */
export function ArrowBox() {
  return <span className="arr" aria-hidden="true"><svg viewBox="0 0 12 12" width="12" height="12"><path d="M3 9 9 3M4.2 3H9v4.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" /></svg></span>;
}
