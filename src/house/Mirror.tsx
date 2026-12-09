import { useEffect, useRef } from "react";
import { sound } from "../hero/sound";
import { lantern } from "./lantern";

/** IX — the mirror shows your light. At first. Stand still and your reflection keeps moving. */
export function Mirror() {
  const ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = ref.current!, c = canvasRef.current!;
    const x = c.getContext("2d")!;
    const refl = { x: 0.5, y: 0.5 };
    let raf = 0, last = performance.now(), ghost = 0;
    const size = () => {
      const k = Math.min(2, devicePixelRatio || 1);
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
      const inView = r.bottom > 0 && r.top < innerHeight;
      sound.mirror(inView ? Math.min(1, 1 - Math.abs(r.top + r.height / 2 - innerHeight / 2) / innerHeight) : 0);
      if (!inView) return;
      const b = c.getBoundingClientRect();
      const W = c.width, H = c.height;

      // where your light would be in the glass
      const mx = (lantern.x - b.left) / b.width, my = (lantern.y - b.top) / b.height;
      const still = now - lantern.moved > 1400;
      // when you stop, it doesn't
      const tx = still ? 0.5 + Math.sin(now / 1300) * 0.32 + Math.sin(now / 517) * 0.06 : mx;
      const ty = still ? 0.45 + Math.sin(now / 1700) * 0.25 : my;
      const lag = still ? 0.8 : 1.6; // always a little late
      refl.x += (tx - refl.x) * (1 - Math.exp(-dt * lag));
      refl.y += (ty - refl.y) * (1 - Math.exp(-dt * lag));
      ghost += ((still ? 1 : 0) - ghost) * (1 - Math.exp(-dt * (still ? 0.5 : 6)));

      // the glass: old silver, dark and uneven
      const g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#1c1f22");
      g.addColorStop(0.5, "#0d0f11");
      g.addColorStop(1, "#16191b");
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      // the room behind you, barely there
      x.fillStyle = "rgba(120,130,140,0.05)";
      x.fillRect(W * 0.1, H * 0.58, W * 0.8, H * 0.004);
      x.fillRect(W * 0.18, H * 0.2, W * 0.002, H * 0.38);
      x.fillRect(W * 0.82, H * 0.2, W * 0.002, H * 0.38);

      // someone standing behind where you'd be — only while you're still
      if (ghost > 0.02) {
        x.save();
        x.globalAlpha = ghost * 0.9;
        const cx = W * 0.62, base = H * 0.98, hh = H * 0.62;
        x.fillStyle = "rgba(3,3,4,0.95)";
        x.beginPath();
        x.moveTo(cx - hh * 0.2, base);
        x.quadraticCurveTo(cx - hh * 0.19, base - hh * 0.62, cx - hh * 0.06, base - hh * 0.7);
        x.lineTo(cx + hh * 0.06, base - hh * 0.7);
        x.quadraticCurveTo(cx + hh * 0.19, base - hh * 0.62, cx + hh * 0.2, base);
        x.fill();
        x.beginPath();
        x.ellipse(cx, base - hh * 0.82, hh * 0.075, hh * 0.1, 0, 0, Math.PI * 2);
        x.fill();
        for (const dx of [-0.025, 0.025]) {
          x.fillStyle = `rgba(230,236,250,${0.85 * ghost})`;
          x.beginPath(); x.arc(cx + dx * hh, base - hh * 0.83, Math.max(1.5, hh * 0.006), 0, Math.PI * 2); x.fill();
        }
        x.restore();
      }

      // the reflected light
      const rx = refl.x * W, ry = refl.y * H, rr = Math.min(W, H) * 0.42;
      const lg = x.createRadialGradient(rx, ry, 0, rx, ry, rr);
      lg.addColorStop(0, "rgba(255,226,170,0.85)");
      lg.addColorStop(0.08, "rgba(255,190,110,0.45)");
      lg.addColorStop(1, "rgba(255,170,90,0)");
      x.globalCompositeOperation = "lighter";
      x.fillStyle = lg;
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = "source-over";

      // tarnish around the edge
      const e = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
      e.addColorStop(0, "rgba(0,0,0,0)");
      e.addColorStop(1, "rgba(0,0,0,0.75)");
      x.fillStyle = e;
      x.fillRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); sound.mirror(0); };
  }, []);

  return (
    <section ref={ref} id="mirror" className="room mr">
      <div className="mr__glass">
        <canvas ref={canvasRef} className="mr__canvas" aria-label="An old mirror reflecting your light" />
      </div>
      <div className="mr__head">
        <p className="room__no">IX — The mirror</p>
        <h2 className="room__line">Your reflection <br />is <em>late.</em></h2>
        <p className="room__sub">Move your light, and it follows. Eventually.</p>
        <p className="mr__dare" data-dark="0.9">Now stand still.</p>
      </div>
    </section>
  );
}
