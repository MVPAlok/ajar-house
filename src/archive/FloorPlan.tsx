import { useRef } from "react";
import { sound } from "../hero/sound";
import { cssVars, useScrollVar } from "../lib/scroll";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

// walls of the ground floor, in drawing order (viewBox 1000 × 640)
const WALLS = [
  "M60 60 H940 V580 H560 M440 580 H60 V60",             // outer walls, with the front door gap
  "M440 580 V300 M560 580 V300",                          // the hall
  "M60 330 H440 M330 60 V330",                            // parlour and study
  "M330 300 H440 M560 300 H700 M700 60 V330 H940",        // ballroom and library
  "M560 360 H690 V470 H560 M575 380 H675 M575 400 H675 M575 420 H675 M575 440 H675 M575 460 H675", // cellar stairs
  "M820 360 A 95 95 0 1 1 819.9 360",                     // the round hall
];

const LABELS = [
  { x: 195, y: 200, t: "Study", sub: "door locked from inside" },
  { x: 250, y: 460, t: "Parlour" },
  { x: 515, y: 190, t: "Ballroom", sub: "flooded since 1931" },
  { x: 820, y: 200, t: "Library" },
  { x: 820, y: 462, t: "Round hall" },
  { x: 500, y: 440, t: "Hall", vertical: true },
  { x: 625, y: 500, t: "Cellar — 12 steps" },
];

/** C — the surveyor's plan of 1929, drawn again by scroll. Then it draws one room more. */
export function FloorPlan() {
  const ref = useRef<HTMLElement>(null);
  const knocked = useRef(false);
  useScrollVar(ref, "pin", (p) => {
    const el = ref.current!;
    el.style.setProperty("--walls", seg(p, 0.02, 0.32).toFixed(3));
    el.style.setProperty("--labels", seg(p, 0.28, 0.4).toFixed(3));
    el.style.setProperty("--route", seg(p, 0.42, 0.7).toFixed(3));
    el.style.setProperty("--extra", seg(p, 0.76, 0.92).toFixed(3));
    if (p > 0.8 && !knocked.current) { knocked.current = true; sound.knock(2); }
    if (p < 0.6) knocked.current = false;
  });

  return (
    <section ref={ref} id="ar-plan" className="fpl">
      <div className="fpl__stage">
        {/* red pencil in the margin: the survey's sum, done again */}
        <div className="fpl__sum" role="img" aria-label="Rooms surveyed in 1929: twelve. Plus one. Rooms counted in March 1931: thirteen.">
          <p className="fpl__line fpl__line--a"><span className="fpl__n">12</span><span className="fpl__why">rooms, surveyed 1929</span></p>
          <p className="fpl__line fpl__line--b"><span className="fpl__n">+&thinsp;1</span><span className="fpl__why">?</span></p>
          <p className="fpl__line fpl__line--c">
            <span className="fpl__n">
              13
              <svg className="fpl__ring" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true">
                <path pathLength={1} d="M70 10 C 40 0, 6 14, 8 42 C 10 70, 60 78, 84 60 C 100 46, 96 16, 66 8 C 56 6, 46 8, 38 12" />
              </svg>
            </span>
            <span className="fpl__why">counted, March 1931</span>
          </p>
        </div>
        {/* the surveyor's title block, lettered on the drawing */}
        <dl className="fpl__block" aria-label="Drawing title block">
          <div className="fpl__cell fpl__cell--wide"><dt>Premises</dt><dd>No. 9, Ashgrove Lane</dd></div>
          <div className="fpl__cell fpl__cell--wide"><dt>Drawing</dt><dd>Ground floor, as built</dd></div>
          <div className="fpl__cell"><dt>Drawn</dt><dd>T. Bell</dd></div>
          <div className="fpl__cell"><dt>Date</dt><dd>June 1929</dd></div>
          <div className="fpl__cell"><dt>Scale</dt><dd>1 : 100</dd></div>
          <div className="fpl__cell"><dt>Sheet</dt><dd>1 of 1</dd></div>
        </dl>

        <svg className="fpl__plan" viewBox="0 -100 1000 760" aria-label="Floor plan of the house">
          {WALLS.map((d, i) => (
            <path key={i} className="fpl__wall" pathLength={1} d={d} style={cssVars({ "--i": i, "--n": WALLS.length })} />
          ))}
          {/* door swings, drawn after the walls */}
          <path className="fpl__swing" pathLength={1} d="M440 580 A 60 60 0 0 1 500 520" />
          <g className="fpl__labels">
            {LABELS.map((l, i) => (
              <g key={i} transform={l.vertical ? `translate(${l.x} ${l.y}) rotate(-90)` : `translate(${l.x} ${l.y})`}>
                <text className="fpl__label" textAnchor="middle">{l.t}</text>
                {l.sub && <text className="fpl__sublabel" textAnchor="middle" y="24">{l.sub}</text>}
              </g>
            ))}
            <text className="fpl__label fpl__label--small" x="500" y="620" textAnchor="middle">Front door — Ashgrove Lane</text>
          </g>
          {/* your way through the house, in red: the hall, the ballroom, the library, the round hall … and on */}
          <path
            className="fpl__route"
            pathLength={1}
            d="M500 640 V330 C 500 250, 470 200, 520 160 C 580 120, 660 130, 740 170 C 800 200, 840 260, 830 340 C 822 400, 800 430, 820 455 C 840 470, 880 300, 860 200 C 840 120, 700 80, 560 40 C 530 30, 510 0, 500 -20"
          />
          {/* the room that isn't on the deed */}
          <g className="fpl__extra">
            <path className="fpl__extraWall" pathLength={1} d="M420 60 V-60 H580 V60" />
            <path className="fpl__hatch" d="M430 -50 L 470 -10 M450 -50 L 510 10 M480 -50 L 540 10 M510 -50 L 570 10 M540 -50 L 570 -20" />
            <text className="fpl__label fpl__label--red" x="500" y="-74" textAnchor="middle">Room 13</text>
            <text className="fpl__sublabel fpl__sublabel--red" x="660" y="-20">not on the deed —</text>
            <text className="fpl__sublabel fpl__sublabel--red" x="660" y="4">do not enter</text>
          </g>
        </svg>
      </div>
    </section>
  );
}
