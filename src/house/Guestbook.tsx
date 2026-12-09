import { useEffect, useRef, useState } from "react";
import { sound } from "../hero/sound";
import { cssVars } from "../lib/scroll";

const ENTRIES: [date: string, name: string, left: string][] = [
  ["14 Oct 1898", "Thomas Ashgrove", "left at 11.40 pm"],
  ["2 Mar 1931", "Margaret Hale", "did not leave"],
  ["19 Nov 1952", "the Pryce children (three)", "did not leave"],
  ["— 1964", "name scratched out", ""],
  ["8 Aug 1987", "D. Okafor", "left at 4.10 am"],
  ["31 Oct 2003", "J. Marin", "did not leave"],
  ["12 Jan 2019", "no name given", "did not leave"],
];

/** Your visit, in the house's own words, from your device's clock. Nothing is stored or sent. */
function yourVisit() {
  const d = new Date();
  const day = d.toLocaleDateString("en-GB", { weekday: "long" });
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const h = d.getHours();
  const part = h < 5 ? "in the dead of night" : h < 12 ? "in the morning" : h < 17 ? "in the afternoon" : h < 21 ? "in the evening" : "at night";
  const time = `${h % 12 || 12}.${String(d.getMinutes()).padStart(2, "0")}`;
  return { date, line: `You — ${day}, ${time} ${part}` };
}

/** VII — every guest is written down. Then the ink starts moving on its own, and writes you in. */
export function Guestbook() {
  const ref = useRef<HTMLElement>(null);
  const [visit] = useState(yourVisit);
  const [phase, setPhase] = useState(0); // 0 waiting, 1 writing you, 2 written, 3 writing the next line

  useEffect(() => {
    const el = ref.current!;
    let timers: number[] = [];
    let started = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return;
      started = true;
      setPhase(1);
      // the pen: a scratch for every few letters
      for (let i = 0; i < 9; i++) timers.push(window.setTimeout(() => sound.scratch(), 300 + i * 320));
      timers.push(window.setTimeout(() => setPhase(2), 3400));
      timers.push(window.setTimeout(() => { setPhase(3); sound.scratch(); }, 5600));
    }, { threshold: 0.5 });
    io.observe(el.querySelector(".gb__book")!);
    return () => { io.disconnect(); timers.forEach(clearTimeout); timers = []; };
  }, []);

  return (
    <section ref={ref} id="guestbook" className="room gb" data-phase={phase}>
      <div className="gb__head">
        <p className="room__no">VII — The guestbook</p>
        <h2 className="room__line">Everyone who came before you <em>signed in.</em></h2>
        <p className="room__sub">Nobody remembers signing.</p>
      </div>

      <div className="gb__book">
        <div className="gb__page">
          <p className="gb__title">Visitors</p>
          <ol className="gb__rows">
            {ENTRIES.map(([d, n, l], i) => (
              <li key={i} className={n === "name scratched out" ? "is-scratched" : ""}>
                <span className="gb__date">{d}</span>
                <span className="gb__name">{n}</span>
                <span className={`gb__left ${l === "did not leave" ? "is-stayed" : ""}`}>{l}</span>
              </li>
            ))}
            {/* the line the house writes for you */}
            <li className="gb__you">
              <span className="gb__date">{visit.date}</span>
              <span className="gb__name gb__ink" style={cssVars({ "--len": visit.line.length })}>{visit.line}</span>
              <span className="gb__left gb__pending">…</span>
            </li>
            {/* and the line after yours, already started */}
            <li className="gb__next">
              <span className="gb__date" />
              <span className="gb__name gb__ink2">Y</span>
              <span className="gb__left" />
            </li>
          </ol>
          <p className="gb__margin" data-dark="0.6">don't sign it. it signs you.</p>
        </div>
      </div>
    </section>
  );
}
