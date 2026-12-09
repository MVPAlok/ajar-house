import { useEffect, useRef, useState, type MouseEvent as RMouseEvent } from "react";
import { sound } from "../hero/sound";

/** Pulls you back out: a slow scroll to the top, so the film plays backwards on the way. */
function rewind(onDone: () => void) {
  const from = window.scrollY, dur = Math.min(6500, 2400 + from / 12);
  const t0 = performance.now();
  let raf = 0, done = false;
  const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); off(); onDone(); };
  const off = () => { window.removeEventListener("wheel", finish); window.removeEventListener("touchstart", finish); };
  window.addEventListener("wheel", finish, { passive: true });
  window.addEventListener("touchstart", finish, { passive: true });
  const step = (now: number) => {
    if (done) return;
    const k = Math.min(1, (now - t0) / dur);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    window.scrollTo({ top: from * (1 - e), behavior: "instant" as ScrollBehavior });
    if (k < 1) raf = requestAnimationFrame(step); else finish();
  };
  raf = requestAnimationFrame(step);
}

/** Your entry in the visitors' log, from your device's clock. Nothing is stored or sent. */
function logLine() {
  const d = new Date();
  const day = d.toLocaleDateString("en-GB", { weekday: "long" });
  const h = d.getHours();
  const part = h < 5 ? "in the dead of night" : h < 12 ? "in the morning" : h < 17 ? "in the afternoon" : h < 21 ? "in the evening" : "at night";
  return `You — ${day}, ${h % 12 || 12}.${String(d.getMinutes()).padStart(2, "0")} ${part}`;
}

/** F — the doorway from the film, glowing at the end of the drowned room. It is the way back. */
export function FinalDoor() {
  const ref = useRef<HTMLElement>(null);
  const [typed, setTyped] = useState("");
  const [state, setState] = useState<"idle" | "near" | "out">("idle");
  const busy = useRef(false);
  const tapped = useRef(false);

  // the log types itself when you arrive, and leaves the last column blank
  useEffect(() => {
    const full = logLine();
    let timer = 0, i = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || i > 0) return;
      const type = () => {
        i++;
        setTyped(full.slice(0, i));
        if (i % 6 === 0) sound.tick(0.6);
        if (i < full.length) timer = window.setTimeout(type, 38 + Math.random() * 40);
      };
      type();
    }, { threshold: 0.4 });
    io.observe(ref.current!);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, []);

  const near = () => { if (!busy.current) { setState("near"); sound.creakOpen(); } };
  const away = () => { if (!busy.current) setState("idle"); };
  const goIn = (e: RMouseEvent) => {
    if (busy.current) return;
    // on a phone: the first tap brings the doorway close, the second goes through
    if ((e.nativeEvent as PointerEvent).pointerType === "touch" && !tapped.current) {
      tapped.current = true;
      near();
      return;
    }
    busy.current = true;
    setState("out");
    sound.slam();
    document.documentElement.classList.add("aj-shake");
    window.setTimeout(() => document.documentElement.classList.remove("aj-shake"), 700);
    window.setTimeout(() => rewind(() => { busy.current = false; tapped.current = false; setState("idle"); }), 1300);
  };

  return (
    <section ref={ref} id="ar-door" className="fd" data-state={state}>
      <div className="fd__scene" aria-hidden="true">
        <img className="fd__img" src="/archive/still-16.9.webp" alt="" loading="lazy" />
        <span className="fd__glow" />
        <span className="fd__eyes"><i /><i /></span>
      </div>

      {/* the register again, torn from the book: line nine struck out, line ten writing itself */}
      <div className="fd__strip" aria-label={`Register of visitors, line 10: ${typed}`}>
        <p className="fd__row fd__row--past">
          <span>9.</span>
          <span className="fd__name">— unsigned —<i aria-hidden="true" /></span>
          <span>14 March 2019</span>
        </p>
        <p className="fd__row">
          <span>10.</span>
          <span className="fd__typed">{typed}<i className="fd__caret" /></span>
        </p>
      </div>

      <button
        className="fd__way"
        onPointerEnter={near}
        onPointerLeave={away}
        onFocus={near}
        onBlur={away}
        onClick={goIn}
        aria-label="Go back in — return to the start of the film"
      >
        <span className="fd__label">Go back in</span>
      </button>

      <footer className="fd__foot">
        <span>ajar — a film you walk through</span>
        <span>Made by Alok Yadav</span>
      </footer>
      <div className="fd__black" aria-hidden="true" />
    </section>
  );
}
