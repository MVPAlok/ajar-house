import { useEffect, useRef, useState } from "react";
import { sound } from "../hero/sound";

/** Pulls you back out of the house: a slow scroll to the top, so the film plays backwards on the way. */
function rewind(onDone: () => void) {
  const from = window.scrollY, dur = Math.min(6000, 2200 + from / 12);
  const t0 = performance.now();
  let raf = 0, cancelled = false;
  const cancel = () => { cancelled = true; cancelAnimationFrame(raf); off(); onDone(); };
  const off = () => { window.removeEventListener("wheel", cancel); window.removeEventListener("touchstart", cancel); };
  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("touchstart", cancel, { passive: true });
  const step = (now: number) => {
    if (cancelled) return;
    const k = Math.min(1, (now - t0) / dur);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    window.scrollTo({ top: from * (1 - e), behavior: "instant" as ScrollBehavior });
    if (k < 1) raf = requestAnimationFrame(step); else { off(); onDone(); }
  };
  raf = requestAnimationFrame(step);
}

/** XII — one door, left ajar. Come close and it opens wider. Something looks out. Go in, and it slams. */
export function TheDoor() {
  const [state, setState] = useState<"idle" | "near" | "watching" | "slam">("idle");
  const watchTimer = useRef(0);
  const blackRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const touch = useRef(false);

  useEffect(() => () => clearTimeout(watchTimer.current), []);

  const near = () => {
    if (busy.current) return;
    setState("near");
    sound.creakOpen();
    clearTimeout(watchTimer.current);
    watchTimer.current = window.setTimeout(() => setState((s) => (s === "near" ? "watching" : s)), 900);
  };
  const away = () => {
    if (busy.current) return;
    clearTimeout(watchTimer.current);
    setState("idle");
  };
  const goIn = () => {
    if (busy.current) return;
    // on a phone there's no hover: the first tap opens it and lets you see the eyes, the second goes in
    if (touch.current && state !== "watching") {
      near();
      window.setTimeout(() => setState("watching"), 500);
      return;
    }
    busy.current = true;
    setState("slam");
    sound.slam();
    document.documentElement.classList.add("aj-shake");
    const black = blackRef.current!;
    black.classList.add("is-on");
    window.setTimeout(() => document.documentElement.classList.remove("aj-shake"), 700);
    window.setTimeout(() => {
      black.classList.remove("is-on");
      rewind(() => {
        busy.current = false;
        setState("idle");
      });
    }, 1100);
  };

  return (
    <section id="door" className="room dr" data-state={state}>
      <p className="room__no">XII — The door</p>
      <h2 className="dr__title">
        <span className="dr__ink" aria-hidden="true">It found you.</span>
        <span className="dr__word">It found you.</span>
      </h2>
      <div className="dr__text">
        <p>Most people walk past the door. You followed a dying light down the corridor,</p>
        <p className="dr__between" data-dark="0.7">it is still behind you</p>
        <p>looked through the keyhole, crossed the drowned room, signed the book,</p>
        <p className="dr__between" data-dark="0.7">don't turn around</p>
        <p>and counted thirteen steps. The door is open now. It does not close from this side.</p>
      </div>

      <div className="dr__way">
        <button
          className="dr__door"
          onPointerEnter={near}
          onPointerLeave={away}
          onFocus={near}
          onBlur={away}
          onPointerDown={(e) => (touch.current = e.pointerType === "touch")}
          onClick={goIn}
          aria-label="Go back in — return to the start of the film"
        >
          <span className="dr__spill" aria-hidden="true" />
          <span className="dr__gap" aria-hidden="true">
            <span className="dr__eyes"><i /><i /></span>
          </span>
          <span className="dr__panel" aria-hidden="true">
            <span className="dr__knob" />
          </span>
        </button>
        <p className="dr__label" aria-hidden="true">
          <span className="dr__label-main">Go back in</span>
          <span className="dr__label-sub">it will be waiting at the end of the hall</span>
        </p>
      </div>

      <footer className="dr__foot">
        <span>ajar — a film you walk through</span>
        <span>Made by Alok Yadav</span>
      </footer>
      <div ref={blackRef} className="dr__black" aria-hidden="true" />
    </section>
  );
}
