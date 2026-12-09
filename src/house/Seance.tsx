import { useEffect, useMemo, useRef, useState } from "react";
import { sound } from "../hero/sound";
import { cssVars } from "../lib/scroll";

type Spot = { key: string; x: number; y: number; label: string; cls?: string };

/** The board's layout, in fractions of its width and height. */
function layout(): Spot[] {
  const s: Spot[] = [];
  const row = (chars: string, y: number, lift: number) =>
    [...chars].forEach((ch, i, a) => {
      const t = i / (a.length - 1);
      s.push({ key: ch, label: ch, x: 0.09 + 0.82 * t, y: y - Math.sin(Math.PI * t) * lift, cls: "sb__l" });
    });
  row("ABCDEFGHIJKLM", 0.42, 0.13);
  row("NOPQRSTUVWXYZ", 0.62, 0.13);
  [..."1234567890"].forEach((n, i) => s.push({ key: n, label: n, x: 0.22 + i * 0.062, y: 0.78, cls: "sb__n" }));
  s.push({ key: "YES", label: "Yes", x: 0.13, y: 0.13, cls: "sb__w" });
  s.push({ key: "NO", label: "No", x: 0.87, y: 0.13, cls: "sb__w" });
  s.push({ key: "BYE", label: "Good bye", x: 0.5, y: 0.92, cls: "sb__w" });
  return s;
}

const MESSAGE = ["W", "H", "Y", " ", "D", "I", "D", " ", "Y", "O", "U", " ", "C", "O", "M", "E", "|", "S", "T", "A", "Y"];

/** X — the séance table. The pointer spells by itself. Grab it and it pulls against you. */
export function Seance() {
  const ref = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const plRef = useRef<HTMLDivElement>(null);
  const spots = useMemo(layout, []);
  const [lit, setLit] = useState("");
  const [said, setSaid] = useState<string[]>([]);

  useEffect(() => {
    const board = boardRef.current!, pl = plRef.current!;
    const byKey = new Map(spots.map((s) => [s.key, s]));
    const pos = { x: 0.5, y: 0.55 }, rest = { x: 0.5, y: 0.55 };
    let target = { ...rest }, step = -1, dwellUntil = 0, raf = 0, last = performance.now(), running = false;
    const drag = { on: false, x: 0, y: 0 };

    const next = (now: number) => {
      step++;
      if (step >= MESSAGE.length) { running = false; target = { ...rest }; return; }
      const k = MESSAGE[step];
      if (k === " ") { target = { x: 0.5, y: 0.52 }; dwellUntil = now + 900; setSaid((s) => [...s, " "]); return; }
      if (k === "|") { target = { ...rest }; dwellUntil = now + 2600; setSaid((s) => [...s, "|"]); return; }
      const sp = byKey.get(k)!;
      target = { x: sp.x, y: sp.y + 0.05 };
      dwellUntil = -1; // set on arrival
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true; step = -1; setSaid([]); setLit(""); dwellUntil = performance.now() + 1200;
      }
    }, { threshold: 0.55 });
    io.observe(board);

    const local = (e: PointerEvent) => {
      const b = board.getBoundingClientRect();
      return { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height };
    };
    const down = (e: PointerEvent) => { drag.on = true; Object.assign(drag, local(e)); pl.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (drag.on) Object.assign(drag, local(e)); };
    const up = () => { drag.on = false; sound.scrape(0); };
    pl.addEventListener("pointerdown", down);
    pl.addEventListener("pointermove", move);
    pl.addEventListener("pointerup", up);
    pl.addEventListener("pointercancel", up);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const px = pos.x, py = pos.y;
      if (drag.on) {
        // it lets you move it, a little, and pulls back towards where it wants to be
        const gx = target.x + (drag.x - target.x) * 0.38, gy = target.y + (drag.y - target.y) * 0.38;
        pos.x += (gx - pos.x) * (1 - Math.exp(-dt * 6));
        pos.y += (gy - pos.y) * (1 - Math.exp(-dt * 6));
      } else if (running) {
        const d = Math.hypot(target.x - pos.x, target.y - pos.y);
        pos.x += (target.x - pos.x) * (1 - Math.exp(-dt * 3.2)) + Math.sin(now / 90) * 0.0006;
        pos.y += (target.y - pos.y) * (1 - Math.exp(-dt * 3.2)) + Math.cos(now / 110) * 0.0006;
        if (d < 0.01 && dwellUntil < 0) {
          const k = MESSAGE[step];
          if (k && k !== " " && k !== "|") { setLit(k); setSaid((s) => [...s, k]); }
          dwellUntil = now + 650;
        }
        if (dwellUntil > 0 && now > dwellUntil) { setLit(""); next(now); }
      } else {
        pos.x += (rest.x - pos.x) * (1 - Math.exp(-dt * 2));
        pos.y += (rest.y - pos.y) * (1 - Math.exp(-dt * 2));
      }
      const speed = Math.hypot(pos.x - px, pos.y - py) / Math.max(dt, 1e-3);
      sound.scrape(Math.min(1, speed * 1.6));
      const tilt = (pos.x - px) * 900;
      pl.style.left = `${(pos.x * 100).toFixed(2)}%`;
      pl.style.top = `${(pos.y * 100).toFixed(2)}%`;
      pl.style.rotate = `${Math.max(-12, Math.min(12, tilt)).toFixed(2)}deg`;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      pl.removeEventListener("pointerdown", down);
      pl.removeEventListener("pointermove", move);
      pl.removeEventListener("pointerup", up);
      pl.removeEventListener("pointercancel", up);
      sound.scrape(0);
    };
  }, [spots]);

  const words = said.join("").split("|");

  return (
    <section ref={ref} id="seance" className="room sb">
      <div className="sb__head">
        <p className="room__no">X — The séance</p>
        <h2 className="room__line">Ask it <em>something.</em></h2>
        <p className="room__sub">It would rather ask you. Grab the pointer if you dare — it pulls back.</p>
      </div>

      <div ref={boardRef} className="sb__board">
        <span className="sb__sun" aria-hidden="true">☼</span>
        <span className="sb__moon" aria-hidden="true">☾</span>
        {spots.map((s) => (
          <span
            key={s.key}
            className={`${s.cls} ${lit === s.key ? "is-lit" : ""}`}
            style={cssVars({ left: `${s.x * 100}%`, top: `${s.y * 100}%` })}
          >
            {s.label}
          </span>
        ))}
        <div ref={plRef} className="sb__planchette" role="img" aria-label="The planchette">
          <span className="sb__lens" />
        </div>
      </div>

      <p className="sb__said" aria-live="polite">
        <span>{words[0] || " "}</span>
        {words.length > 1 && <span className="sb__said2">{words[1] || " "}</span>}
      </p>
    </section>
  );
}
