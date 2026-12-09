import { useEffect, useRef } from "react";
import { sound } from "../hero/sound";
import { litAt } from "./lantern";

const SITTERS = [
  { name: "Thomas Ashgrove", year: "1898", kind: "man", hue: [58, 40, 28] },
  { name: "Margaret Hale", year: "1931", kind: "woman", hue: [44, 38, 40] },
  { name: "The Pryce children", year: "1952", kind: "children", hue: [36, 42, 38] },
  { name: "J. Marin", year: "2003", kind: "man", hue: [30, 34, 46] },
] as const;

/** A dark oil painting: varnish, crackle, and (when it's there) a sitter with no face but its eyes. */
function paint(c: HTMLCanvasElement, s: (typeof SITTERS)[number], vis: number, near: number, t: number, lit: number) {
  const x = c.getContext("2d")!;
  const W = c.width, H = c.height;
  const [r, g, b] = s.hue;
  const bg = x.createRadialGradient(W * 0.5, H * 0.38, W * 0.05, W * 0.5, H * 0.5, W * 0.85);
  bg.addColorStop(0, `rgb(${r * 1.6},${g * 1.5},${b * 1.3})`);
  bg.addColorStop(1, `rgb(${r * 0.35},${g * 0.32},${b * 0.3})`);
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);
  // varnish
  x.globalCompositeOperation = "multiply";
  const v = x.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.8);
  v.addColorStop(0, "rgba(255,230,190,1)");
  v.addColorStop(1, "rgba(60,40,25,1)");
  x.fillStyle = v;
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = "source-over";
  // the room is dark: the painting only shows properly where your light reaches it
  x.fillStyle = `rgba(3,3,4,${0.78 * (1 - lit)})`;
  x.fillRect(0, 0, W, H);

  const eyes: [number, number, number, number][] = [];
  if (vis > 0.01) {
    x.save();
    x.globalAlpha = vis;
    const sc = 1 + near; // closer to the glass each time it comes back
    x.translate(W / 2, H);
    x.scale(sc, sc);
    const sway = Math.sin(t / 1400) * W * 0.004;
    const figure = (cx: number, size: number) => {
      const hw = W * 0.13 * size, hy = -H * 0.58 * size;
      x.fillStyle = "rgba(6,5,5,0.96)";
      // shoulders and body
      x.beginPath();
      x.moveTo(cx - W * 0.36 * size, 0);
      x.quadraticCurveTo(cx - W * 0.33 * size, -H * 0.36 * size, cx - W * 0.1 * size, -H * 0.4 * size);
      x.lineTo(cx + W * 0.1 * size, -H * 0.4 * size);
      x.quadraticCurveTo(cx + W * 0.33 * size, -H * 0.36 * size, cx + W * 0.36 * size, 0);
      x.closePath();
      x.fill();
      // head
      x.beginPath();
      x.ellipse(cx + sway, hy, hw, hw * 1.28, 0, 0, Math.PI * 2);
      x.fill();
      // the eyes: two pale points (drawn last, so they glow in the dark)
      const blink = Math.sin(t / 900 + cx) > -0.97 ? 1 : 0.1;
      for (const dx of [-0.36, 0.36]) eyes.push([cx + sway + dx * hw, hy - hw * 0.05, hw, blink]);
    };
    if (s.kind === "children") {
      figure(-W * 0.22, 0.62);
      figure(W * 0.22, 0.66);
      figure(0, 0.74);
    } else figure(0, 1);
    for (const [ex, ey, hw, blink] of eyes) {
      const eg = x.createRadialGradient(ex, ey, 0, ex, ey, hw * 0.34);
      eg.addColorStop(0, `rgba(235,240,255,${0.95 * blink})`);
      eg.addColorStop(0.22, `rgba(200,210,230,${0.4 * blink})`);
      eg.addColorStop(1, "rgba(200,210,230,0)");
      x.fillStyle = eg;
      x.fillRect(ex - hw * 0.34, ey - hw * 0.34, hw * 0.68, hw * 0.68);
    }
    x.restore();
  }
}

function crackle(c: HTMLCanvasElement, seed: number) {
  const x = c.getContext("2d")!;
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  x.strokeStyle = "rgba(0,0,0,0.35)";
  x.lineWidth = 0.6;
  for (let i = 0; i < 70; i++) {
    let px = rnd() * c.width, py = rnd() * c.height;
    x.beginPath();
    x.moveTo(px, py);
    for (let k = 0; k < 4; k++) { px += (rnd() - 0.5) * 40; py += (rnd() - 0.5) * 40; x.lineTo(px, py); }
    x.stroke();
  }
}

/** VIII — the sitters are only in their frames when your light isn't on them. */
export function Portraits() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current!;
    const frames = [...root.querySelectorAll<HTMLCanvasElement>(".pt__canvas")];
    const cracks = [...root.querySelectorAll<HTMLCanvasElement>(".pt__crack")];
    const state = frames.map(() => ({ vis: 1, near: 0, wasUp: true }));
    let raf = 0, last = performance.now(), tickT = 0;
    const size = () => frames.forEach((c, i) => {
      const w = Math.round(c.clientWidth * Math.min(2, devicePixelRatio || 1)), h = Math.round(c.clientHeight * Math.min(2, devicePixelRatio || 1));
      if (w && (c.width !== w || c.height !== h)) {
        c.width = w; c.height = h;
        cracks[i].width = w; cracks[i].height = h;
        crackle(cracks[i], 7919 * (i + 1));
      }
    });
    size();
    const ro = new ResizeObserver(size);
    frames.forEach((c) => ro.observe(c));
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const r = root.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      if (now - tickT > 1000) { tickT = now; sound.tick(0.8); } // a clock somewhere on this wall
      frames.forEach((c, i) => {
        const b = c.getBoundingClientRect();
        const lit = litAt(b.left + b.width / 2, b.top + b.height / 2, 0.8);
        const st = state[i];
        const target = lit > 0.3 ? 0 : 1;
        st.vis += (target - st.vis) * (1 - Math.exp(-dt * (target > st.vis ? 0.9 : 14)));
        const up = st.vis > 0.6;
        if (up && !st.wasUp) st.near = Math.min(0.32, st.near + 0.08);
        st.wasUp = up;
        paint(c, SITTERS[i], st.vis, st.near, now + i * 777, litAt(b.left + b.width / 2, b.top + b.height / 2, 1.1));
      });
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <section ref={ref} id="portraits" className="room pt">
      <div className="pt__head">
        <p className="room__no">VIII — The portraits</p>
        <h2 className="room__line">They were all <em>invited.</em></h2>
        <p className="room__sub" data-dark="0.9">Light a frame and it's empty. Look away and they're back — a little closer.</p>
      </div>
      <div className="pt__wall">
        {SITTERS.map((s, i) => (
          <figure key={i} className="pt__frame">
            <div className="pt__canvasWrap">
              <canvas className="pt__canvas" />
              <canvas className="pt__crack" aria-hidden="true" />
            </div>
            <figcaption>
              <span>{s.name}</span>
              <span className="pt__year">{s.year}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
