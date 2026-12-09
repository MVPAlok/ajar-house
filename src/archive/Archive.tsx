import { useEffect, useRef, useState } from "react";
import { sound } from "../hero/sound";
import { Burn } from "./Burn";
import { FrontPage } from "./FrontPage";
import { Darkroom } from "./Darkroom";
import { FloorPlan } from "./FloorPlan";
import { Witnesses } from "./Witnesses";
import { Rules } from "./Rules";
import { FinalDoor } from "./FinalDoor";
import "./fonts";
import "./archive.css";

// folios of the file, numbered on from the film's six chapters
const FILES = [
  { id: "ar-register", n: "VII" },
  { id: "ar-herald", n: "VIII" },
  { id: "ar-darkroom", n: "IX" },
  { id: "ar-plan", n: "X" },
  { id: "ar-witnesses", n: "XI" },
  { id: "ar-rules", n: "XII" },
  { id: "ar-door", n: "XIII" },
];

/** Beyond the orb: the archive of the house. Light paper, red ink, and two moments of dark. */
export function Archive() {
  const ref = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const [file, setFile] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  useEffect(() => sound.subscribe(setSoundOn), []);

  useEffect(() => {
    let raf = 0, last = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r = ref.current!.getBoundingClientRect();
      const vh = window.innerHeight;
      const on = r.top < vh * 0.15 && r.bottom > 0;
      barRef.current!.style.opacity = on ? "1" : "0";
      if (r.top < vh && r.bottom > 0) sound.house(0.25);
      let f = 0;
      // the folio is whichever section holds the middle of the screen
      FILES.forEach((x, i) => {
        const b = document.getElementById(x.id)?.getBoundingClientRect();
        if (b && b.top <= vh * 0.5 && b.bottom > vh * 0.5) f = i;
      });
      if (f !== last) { last = f; setFile(f); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section ref={ref} id="beyond" className="ar" aria-label="The case file">
      {/* the bar inverts itself over light paper and dark rooms alike */}
      <header ref={barRef} className="ar-bar">
        <a className="ar-bar__brand" href="#top">ajar</a>
        <span className="ar-bar__file" aria-label={`Folio ${FILES[file].n}`}>{FILES[file].n}</span>
        <button className="ar-bar__sound" onClick={() => void sound.toggle()} aria-pressed={soundOn}>
          {soundOn ? "Sound on" : "Sound off"}
        </button>
      </header>
      <Burn />
      <FrontPage />
      <Darkroom />
      <FloorPlan />
      <Witnesses />
      <Rules />
      <FinalDoor />
    </section>
  );
}
