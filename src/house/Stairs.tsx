import { useEffect, useRef } from "react";
import { sound } from "../hero/sound";
import { useScrollVar } from "../lib/scroll";

const STEPS = 13;

/** XI — down into the cellar, one step per scroll. The house has twelve steps. */
export function Stairs() {
  const ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const spRef = useRef(0);
  useScrollVar(ref, "pin", (p) => (spRef.current = p));

  useEffect(() => {
    const root = ref.current!, c = canvasRef.current!;
    const x = c.getContext("2d")!;
    let raf = 0, eased = 0, lastStep = 0, last = performance.now(), knocked = false;
    const size = () => {
      const k = Math.min(1.5, devicePixelRatio || 1);
      c.width = Math.round(c.clientWidth * k);
      c.height = Math.round(c.clientHeight * k);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(c);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const r = root.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      eased += (spRef.current - eased) * (1 - Math.exp(-dt * 6));
      const depth = eased * STEPS; // how many steps down you are
      const step = Math.min(STEPS, Math.floor(depth + 0.15));
      if (step !== lastStep) {
        if (step > lastStep) sound.step();
        lastStep = step;
        if (numRef.current) numRef.current.textContent = String(Math.max(1, step));
        root.dataset.step = String(step);
        if (step >= STEPS && !knocked) { knocked = true; window.setTimeout(() => sound.knock(3), 500); }
        if (step < STEPS - 1) knocked = false;
      }

      const W = c.width, H = c.height;
      const vx = W * 0.5, vy = H * 0.28; // where the stairwell disappears
      x.fillStyle = "#050506";
      x.fillRect(0, 0, W, H);
      const frac = depth - Math.floor(depth);
      // draw from the farthest step to the nearest
      for (let i = 9; i >= 0; i--) {
        const z = i - frac + 0.35;            // distance of this step's front edge
        const z2 = z + 1;
        const y1 = vy + (H * 0.95) / (z + 0.6);  // front edge on screen
        const y0 = vy + (H * 0.95) / (z2 + 0.6); // back edge
        const half1 = (W * 0.78) / (z + 0.6), half0 = (W * 0.78) / (z2 + 0.6);
        const fog = Math.max(0, 1 - z / 9);
        const n = Math.floor(depth) + i;
        const stone = 30 + ((n * 37) % 11);
        // tread
        x.fillStyle = `rgb(${stone * fog * 1.05},${stone * fog},${stone * fog * 0.92})`;
        x.beginPath();
        x.moveTo(vx - half0, y0); x.lineTo(vx + half0, y0); x.lineTo(vx + half1, y1); x.lineTo(vx - half1, y1);
        x.closePath(); x.fill();
        // riser below the front edge
        const yR = y1 + (H * 0.32) / (z + 0.6);
        x.fillStyle = `rgb(${stone * fog * 0.45},${stone * fog * 0.42},${stone * fog * 0.4})`;
        x.fillRect(vx - half1, y1, half1 * 2, yR - y1);
        // a worn edge
        x.fillStyle = `rgba(200,180,150,${0.08 * fog})`;
        x.fillRect(vx - half1, y1 - 1, half1 * 2, 2);
      }
      // the walls closing in
      for (const side of [-1, 1]) {
        const g = x.createLinearGradient(vx + side * W * 0.5, 0, vx, 0);
        g.addColorStop(0, "rgba(16,15,14,1)");
        g.addColorStop(1, "rgba(16,15,14,0)");
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(vx + side * W * 0.62, -H * 0.1);
        x.lineTo(vx + side * W * 0.04, vy);
        x.lineTo(vx + side * W * 0.62, H * 1.1);
        x.closePath();
        x.fill();
      }
      // the bottom of the stairs: blacker than black
      const pit = x.createRadialGradient(vx, vy, 0, vx, vy, W * 0.18);
      pit.addColorStop(0, "rgba(0,0,0,1)");
      pit.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = pit;
      x.fillRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <section ref={ref} id="stairs" className="room st" data-step="0">
      <div className="st__stage">
        <canvas ref={canvasRef} className="st__canvas" aria-hidden="true" />
        <div className="st__head">
          <p className="room__no">XI — The stairs</p>
          <h2 className="room__line">Count the <em>steps.</em></h2>
        </div>
        <p className="st__count" aria-live="polite">
          <span ref={numRef}>1</span>
          <span className="st__of">of twelve</span>
        </p>
        <p className="st__wrong">There are only twelve.</p>
      </div>
    </section>
  );
}
