import { useEffect, useRef, useState } from "react";
import { sound } from "../hero/sound";
import { lantern, litAt } from "./lantern";
import { Guestbook } from "./Guestbook";
import { Portraits } from "./Portraits";
import { Mirror } from "./Mirror";
import { Seance } from "./Seance";
import { Stairs } from "./Stairs";
import { TheDoor } from "./TheDoor";
import "./house.css";

const ROOMS = [
  { id: "guestbook", n: "VII", name: "The guestbook" },
  { id: "portraits", n: "VIII", name: "The portraits" },
  { id: "mirror", n: "IX", name: "The mirror" },
  { id: "seance", n: "X", name: "The séance" },
  { id: "stairs", n: "XI", name: "The stairs" },
  { id: "door", n: "XII", name: "The door" },
];

/**
 * Beyond the orb: the house itself. The whole page is dark except where your lantern is,
 * and the lantern is running out of oil the deeper you go. Something follows you from room to room.
 */
export function House() {
  const ref = useRef<HTMLElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const followRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLSpanElement>(null);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => sound.subscribe(setSoundOn), []);

  useEffect(() => {
    const root = ref.current!, dark = darkRef.current!, bar = barRef.current!, follow = followRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touchOnly = window.matchMedia("(hover: none)").matches;
    const ptr = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const onMove = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; lantern.moved = performance.now(); };
    const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) { ptr.x = t.clientX; ptr.y = t.clientY; lantern.moved = performance.now(); } };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });

    let raf = 0, last = performance.now(), lastRoom = -1, nextFollow = performance.now() + 9000, cutUntil = 0, nextCut = performance.now() + 4000;
    let hidden: HTMLElement[] = [];
    const collect = () => (hidden = [...root.querySelectorAll<HTMLElement>("[data-dark]")]);
    collect();
    const mo = new MutationObserver(collect);
    mo.observe(root, { childList: true, subtree: true });

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const vh = window.innerHeight, vw = window.innerWidth;
      const r = root.getBoundingClientRect();
      const active = r.top < vh && r.bottom > 0;
      bar.style.opacity = String(Math.min(1, Math.max(0, (vh * 0.4 - r.top) / (vh * 0.3))));
      dark.style.visibility = active ? "visible" : "hidden";
      if (!active) return;

      // the oil runs down as you go deeper
      const prog = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      lantern.oil = 1 - prog * 0.8;
      root.style.setProperty("--oil", lantern.oil.toFixed(3));

      // your light: the pointer, or a slow wander when nobody holds it
      // with a mouse, the light stays where you left it; on a phone it wanders between touches
      const idle = touchOnly ? now - lantern.moved > 2600 : lantern.moved < 0;
      const tx = idle ? vw * (0.5 + Math.sin(now / 2600) * 0.3) : ptr.x;
      const ty = idle ? vh * (0.5 + Math.sin(now / 1900) * 0.18) : ptr.y;
      const k = 1 - Math.exp(-dt * (idle ? 1.2 : 9));
      lantern.x += (tx - lantern.x) * k;
      lantern.y += (ty - lantern.y) * k;

      // it sputters, and once in a while goes out (never faster than ~2 Hz)
      if (!reduced && now > nextCut) { cutUntil = now + 120 + Math.random() * 200; nextCut = cutUntil + 3000 + Math.random() * 5000 * lantern.oil; }
      lantern.cut = now < cutUntil;
      const flick = 1 + Math.sin(now / 83) * 0.015 + Math.sin(now / 37) * 0.01;
      const base = Math.min(vw, 900) * 0.26 + 150;
      lantern.r = (base * (0.45 + lantern.oil * 0.55)) * flick * (lantern.cut ? 0.25 : 1);

      dark.style.setProperty("--lx", `${lantern.x.toFixed(1)}px`);
      dark.style.setProperty("--ly", `${lantern.y.toFixed(1)}px`);
      dark.style.setProperty("--lr", `${lantern.r.toFixed(1)}px`);
      dark.style.setProperty("--top", `${Math.max(0, r.top).toFixed(1)}px`);

      // words that only exist in your light
      for (const el of hidden) {
        const b = el.getBoundingClientRect();
        if (b.bottom < 0 || b.top > vh) continue;
        const v = litAt(b.left + b.width / 2, b.top + b.height / 2, Number(el.dataset.dark) || 0.75);
        el.style.setProperty("--seen", v.toFixed(3));
      }

      // which room are we in
      let room = 0;
      ROOMS.forEach((rm, i) => { const el = document.getElementById(rm.id); if (el && el.getBoundingClientRect().top < vh * 0.5) room = i; });
      if (room !== lastRoom) {
        lastRoom = room;
        roomRef.current!.textContent = `${ROOMS[room].n} — ${ROOMS[room].name}`;
      }

      // something follows you from room to room: a shape crossing the edge of the screen
      if (!reduced && now > nextFollow) {
        nextFollow = now + 16000 + Math.random() * 14000;
        follow.dataset.side = Math.random() < 0.5 ? "l" : "r";
        follow.classList.remove("is-passing");
        void follow.offsetWidth;
        follow.classList.add("is-passing");
        sound.creakOpen();
      }
      sound.house(1 - lantern.oil);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
    };
  }, []);

  return (
    <section ref={ref} id="beyond" className="house" aria-label="Inside the house">
      {/* the house bar: where you are, how much oil is left, sound */}
      <header ref={barRef} className="hb2" aria-hidden="false">
        <a className="hb2__brand" href="#top">ajar</a>
        <span ref={roomRef} className="hb2__room">VII — The guestbook</span>
        <span className="hb2__right">
          <span className="hb2__oil" title="Oil left in your lantern">
            <span className="hb2__flame" aria-hidden="true" />
            <span className="hb2__oil-word">oil</span>
          </span>
          <button className={`aj__sound ${soundOn ? "is-on" : ""}`} onClick={() => void sound.toggle()} aria-pressed={soundOn}>
            <span className="aj__wave" aria-hidden="true"><i /><i /><i /></span>
            {soundOn ? "Sound on" : "Sound off"}
          </button>
        </span>
      </header>

      <Guestbook />
      <Portraits />
      <Mirror />
      <Seance />
      <Stairs />
      <TheDoor />

      {/* ink seeping out of "It found you." */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="ink-seep" x="-10%" y="-10%" width="120%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.012" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="A" yChannelSelector="R" />
        </filter>
      </svg>

      {/* the dark: everything outside your light */}
      <div ref={darkRef} className="house__dark" aria-hidden="true" />
      <div ref={followRef} className="house__follow" aria-hidden="true" />
    </section>
  );
}
