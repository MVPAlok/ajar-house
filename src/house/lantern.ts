/**
 * Your lantern inside the house. House.tsx moves it every frame; the rooms read it.
 * x, y: viewport pixels. r: how far the light reaches (shrinks as the oil runs out).
 */
export const lantern = {
  x: typeof window === "undefined" ? 0 : window.innerWidth * 0.5,
  y: typeof window === "undefined" ? 0 : window.innerHeight * 0.5,
  r: 380,
  oil: 1,
  cut: false,
  /** ms timestamp of the last pointer movement */
  moved: -1e9,
};

/** 0 (dark) → 1 (fully in your light) for a point on screen. */
export function litAt(x: number, y: number, reach = 0.75) {
  if (lantern.cut) return 0;
  const d = Math.hypot(x - lantern.x, y - lantern.y) / (lantern.r * reach);
  const k = Math.min(1, Math.max(0, 1 - d));
  return k * k * (3 - 2 * k);
}

export const smoothstep = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
