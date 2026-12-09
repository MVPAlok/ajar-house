import { useLayoutEffect, useRef, useState } from "react";
import { sound } from "../hero/sound";
import { useScrollVar } from "../lib/scroll";

const RULES = [
  { a: "Never knock.", b: "It will answer." },
  { a: "If the light goes out,", b: "stand still and count to ten." },
  { a: "Don't count the stairs", b: "on the way down." },
  { a: "If someone is standing at the end of the hall,", b: "don't look at them for long." },
  { a: "If you hear your own name,", b: "do not answer.", rewrite: "It already knows your name." },
];

// the scroll is told in steps: one per rule, the rewrite, the pull back to the whole door, then the dark
const STEP_REWRITE = RULES.length, STEP_WIDE = RULES.length + 1, STEP_DARK = RULES.length + 2;
const STEPS = STEP_DARK + 1;

/** The card pinned inside the front door. The camera leans in close while the same hand writes each rule,
 *  then pulls back to show the card on the door, and the light goes. */
export function Rules() {
  const ref = useRef<HTMLElement>(null);
  const camRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(-1);
  const fired = useRef({ knock: false, dark: false, line: -1 });

  useScrollVar(ref, "pin", (p) => {
    const s = Math.max(-1, Math.min(STEPS - 1, Math.floor((p - 0.03) * (STEPS + 0.6))));
    setStep((old) => (old === s ? old : s));
    const line = Math.min(s, STEP_REWRITE);
    if (line >= 0 && line !== fired.current.line) { fired.current.line = line; sound.scratch(); }
    if (s < 0) fired.current.line = -1;
    if (s === 0 && !fired.current.knock) { fired.current.knock = true; sound.knock(3); }
    if (p < 0.02) fired.current.knock = false;
    if (s === STEP_DARK && !fired.current.dark) { fired.current.dark = true; sound.sting(1); }
    if (s < STEP_DARK) fired.current.dark = false;
  });

  // aim the camera: lean in on the line being written, or pull back to the whole door
  useLayoutEffect(() => {
    const aim = () => {
      const cam = camRef.current;
      if (!cam) return;
      const card = cam.querySelector<HTMLElement>(".rl__card")!;
      const focus = step < 0 ? 0 : Math.min(step, RULES.length - 1);
      const wide = step < 0 || step >= STEP_WIDE;
      if (wide) {
        cam.style.setProperty("--tx", "0px");
        cam.style.setProperty("--ty", "0px");
        cam.style.setProperty("--s", step < 0 ? "0.94" : "1");
        return;
      }
      const li = card.querySelectorAll<HTMLElement>(".rl__rule")[focus];
      const text = li.querySelector<HTMLElement>(".rl__text")!;
      // the written line's box, in the card's own (unscaled) coordinates, from the card's centre
      const w = Math.max(text.offsetWidth, step === STEP_REWRITE ? li.querySelector<HTMLElement>(".rl__new")!.offsetWidth : 0);
      const left = li.offsetLeft;
      const lx = left + (w + 60) / 2 - card.offsetWidth / 2;
      const ly = li.offsetTop + li.offsetHeight / 2 - card.offsetHeight / 2 + (step === STEP_REWRITE ? 10 : 0);
      const vw = window.innerWidth, vh = window.innerHeight;
      const s = Math.min(2.6, (vw * 0.84) / (w + 60), (vh * 0.5) / li.offsetHeight);
      cam.style.setProperty("--tx", `${(-lx * s).toFixed(1)}px`);
      cam.style.setProperty("--ty", `${(-ly * s).toFixed(1)}px`);
      cam.style.setProperty("--s", s.toFixed(3));
    };
    aim();
    window.addEventListener("resize", aim);
    return () => window.removeEventListener("resize", aim);
  }, [step]);

  const wide = step < 0 || step >= STEP_WIDE;
  return (
    <section ref={ref} id="ar-rules" className={`rl ${wide ? "is-wide" : "is-close"} ${step >= STEP_DARK ? "is-dark" : ""}`}>
      <div className="rl__stage">
        {/* the inside of the front door: painted panels, a brass bolt, lamplight from the hall */}
        <div className="rl__door" aria-hidden="true">
          <span className="rl__panel rl__panel--top" />
          <span className="rl__panel rl__panel--low" />
          <span className="rl__bolt" />
        </div>
        <div ref={camRef} className="rl__cam">
          <div className="rl__card">
            <span className="rl__pin" aria-hidden="true" />
            <p className="rl__top">keep to these —</p>
            <ol className="rl__list">
              {RULES.map((r, k) => (
                <li key={k} className={`rl__rule ${step >= k ? "is-on" : ""} ${Math.min(step, RULES.length - 1) === k ? "is-now" : ""}`}>
                  <span className="rl__num">{k + 1}.</span>
                  <span className="rl__body">
                    <span className="rl__text">
                      {r.a}{" "}
                      {r.rewrite ? <s className={step >= STEP_REWRITE ? "is-struck" : ""}>{r.b}</s> : r.b}
                    </span>
                    {r.rewrite && <span className={`rl__new ${step >= STEP_REWRITE ? "is-on" : ""}`}>{r.rewrite}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="rl__dark" aria-hidden={step < STEP_DARK}>It has always known.</p>
      </div>
    </section>
  );
}
