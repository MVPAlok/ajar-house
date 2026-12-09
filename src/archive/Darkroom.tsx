import { useRef } from "react";
import { sound } from "../hero/sound";
import { useScrollVar } from "../lib/scroll";
import { cssVars } from "../lib/scroll";

const PRINTS = [
  { src: "/archive/still-3.5.webp", label: "Roll 7, frame 2 — the hall, 11.40 pm", tilt: -2 },
  { src: "/archive/still-8.6.webp", label: "frame 5 — the study door", tilt: 1.5 },
  { src: "/archive/still-13.0.webp", label: "frame 9 — the ballroom (flooded)", tilt: -1 },
  { src: "/archive/still-21.6.webp", label: "frame 11 — the library", tilt: 2 },
  { src: "/archive/family.jpg", label: "found in the hall — the Pryces, spring 1931", tilt: -1.5, big: true },
];

/** B — the prints hang under the red safelight. Scroll, and each one develops out of white paper. */
export function Darkroom() {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const developed = useRef<boolean[]>([]);
  useScrollVar(ref, "pin", (p) => {
    const track = trackRef.current;
    if (!track) return;
    const vw = window.innerWidth;
    // the line of prints slides past, right to left, and stops with the last print in the middle of the room
    const last = track.lastElementChild as HTMLElement;
    const lastCenter = last.offsetLeft + last.offsetWidth / 2;
    const start = vw * 0.62;
    const k = Math.min(1, p / 0.78);
    track.style.transform = `translateX(${(start - k * (start + lastCenter - vw * 0.5)).toFixed(1)}px)`;
    // each print develops as it reaches the middle of the room
    track.querySelectorAll<HTMLElement>(".dk__print").forEach((el, i) => {
      const b = el.getBoundingClientRect();
      const mid = b.left + b.width / 2;
      const k = Math.min(1, Math.max(0, 1 - (mid - vw * 0.5) / (vw * 0.55)));
      el.style.setProperty("--dev", k.toFixed(3));
      if (k > 0.95 && !developed.current[i]) { developed.current[i] = true; sound.scratch(); }
      if (k < 0.3) developed.current[i] = false;
    });
  });

  return (
    <section ref={ref} id="ar-darkroom" className="dk">
      <div className="dk__stage">
        {/* masking tape on the drying line, marked in grease pencil */}
        <p className="dk__tape">
          <span>Roll 7 — Hale.</span>
          <span>12 exposed, 4 printed.</span>
          <span className="dk__tapeBig">They came out wrong.</span>
        </p>
        <div className="dk__wire" aria-hidden="true" />
        <div ref={trackRef} className="dk__track">
          {PRINTS.map((p, i) => (
            <figure key={i} className={`dk__print ${p.big ? "is-big" : ""}`} style={cssVars({ "--tilt": `${p.tilt}deg` })}>
              <span className="dk__peg" aria-hidden="true" />
              <div className="dk__paper">
                <img src={p.src} alt="" loading="lazy" />
                {p.big && (
                  <>
                    <svg className="dk__mark" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true">
                      <path pathLength={1} d="M51 25 C 54 19, 63 19, 65 26 C 67 34, 66 44, 60 48 C 54 51, 49 46, 48 38 C 47 32, 49 27, 55 24" />
                    </svg>
                    <span className="dk__note">who is standing behind them?</span>
                  </>
                )}
              </div>
              <figcaption>{p.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
