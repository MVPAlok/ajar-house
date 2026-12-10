import { useEffect, useRef, useState } from "react";
import { FrameStore, loadManifest } from "./FrameStore";
import { Renderer } from "./Renderer";
import { sound } from "./sound";
import {
  CHAPTERS, DOOR_FOOT, DOOR_W, FILM_SECONDS, HEAVY, KEYHOLE, LINES, ORB, REFLECTION, SEA_DOOR_H, SEA_DOOR_W, SEA_WATER,
  TENSION, TRACK_VH, WHISPERS, bump, chapterAt, clamp, darkAt, keys, smooth, timeAt, win4,
} from "./config";
import { cssVars } from "../lib/scroll";

const FELL = `"IM Fell English", "Iowan Old Style", "Palatino Linotype", Georgia, serif`;

/** The hidden words: whispers in red (only seen in your light), the water's words in green, drawn upside down. */
function drawWords(c: HTMLCanvasElement, w: number, h: number, set: number, swapped: Set<number>) {
  const k = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const x = c.getContext("2d")!;
  x.setTransform(k, 0, 0, k, 0, 0);
  x.clearRect(0, 0, w, h);
  x.textAlign = "center";
  x.textBaseline = "middle";
  const s = Math.min(w, h);
  if (set >= 0) {
    x.fillStyle = "rgb(255,0,0)";
    WHISPERS[set].words.forEach((wd, i) => {
      x.save();
      x.translate(wd.x * w, wd.y * h);
      x.rotate(wd.rot);
      const txt = swapped.has(i) && wd.alt ? wd.alt : wd.text;
      let size = wd.size * s;
      x.font = `italic ${Math.round(size)}px ${FELL}`;
      // narrow screens: shrink a whisper until it fits between its spot and the nearer edge
      const room = Math.min(wd.x, 1 - wd.x) * 2 * w * 0.92;
      const tw = x.measureText(txt).width;
      if (tw > room) { size *= room / tw; x.font = `italic ${Math.round(size)}px ${FELL}`; }
      x.fillText(txt, 0, 0);
      x.restore();
    });
  }
  // the water's words: mirrored top-to-bottom, so they read as a reflection
  x.save();
  x.globalCompositeOperation = "lighter";
  x.fillStyle = "rgb(0,255,0)";
  x.translate(w / 2, h * 0.83);
  x.scale(1, -1);
  x.font = `italic ${Math.round(s * (w < 700 ? 0.06 : 0.05))}px ${FELL}`;
  x.fillText(REFLECTION.text, 0, 0);
  x.restore();
}

function whisperSet(t: number) {
  return WHISPERS.findIndex((s) => t >= s.win[0] - 0.4 && t <= s.win[1] + 0.4);
}

const tc = (t: number) => `00:${String(Math.floor(t)).padStart(2, "0")}`;

/**
 * ajar — a film you walk through.
 * A tall track pins a stage; scroll is eased, mapped through the beat map to film time,
 * and one loop writes the frame, the shader state and a few CSS variables. React stays out of the way.
 */
export function AjarHero() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const emberRef = useRef<HTMLSpanElement>(null);
  const idleRef = useRef<HTMLParagraphElement>(null);
  const chRef = useRef<HTMLSpanElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const touchRef = useRef<() => void>(() => {});
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    let cancelled = false, raf = 0, store: FrameStore | null = null, gl: Renderer | null = null;
    const track = trackRef.current!, stage = stageRef.current!, canvas = canvasRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    try {
      gl = new Renderer(canvas);
    } catch (e) {
      console.warn("[ajar] WebGL2 unavailable — plain canvas", e);
    }
    const ctx2d = gl ? null : canvas.getContext("2d");
    stage.classList.toggle("no-gl", !gl);

    const words = document.createElement("canvas");
    let W = 0, H = 0, wordSet = -2;
    // words you have looked at, and when the light last left them — they change once you look away
    const swapped = new Set<number>();
    const litAt = new Map<number, number>();
    const paintWords = (set: number) => {
      if (set !== wordSet) { swapped.clear(); litAt.clear(); }
      wordSet = set;
      if (gl && W > 0) {
        drawWords(words, W, H, set, swapped);
        gl.setText(words);
      }
    };
    const layout = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (W <= 0 || H <= 0) return;
      if (gl) gl.resize(dpr);
      else {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      paintWords(wordSet < -1 ? -1 : wordSet);
    };
    layout();
    document.fonts?.load(`italic 40px "IM Fell English"`).then(() => !cancelled && layout()).catch(() => {});
    const ro = new ResizeObserver(layout);
    ro.observe(stage);

    // ── your light: follows the pointer (or your finger); drifts on its own when left alone
    const ptr = { x: 0.5, y: 0.55, lx: 0.5, ly: 0.55, moved: -1e9 };
    let active = performance.now(); // last time you moved or scrolled
    const poke = () => (active = performance.now());
    window.addEventListener("scroll", poke, { passive: true });
    const setPtr = (cx: number, cy: number) => {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      ptr.x = clamp((cx - r.left) / r.width);
      ptr.y = clamp((cy - r.top) / r.height);
      ptr.moved = performance.now();
      poke();
    };
    const onMove = (e: PointerEvent) => setPtr(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => e.touches[0] && setPtr(e.touches[0].clientX, e.touches[0].clientY);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("touchstart", onTouch, { passive: true });
    stage.addEventListener("touchmove", onTouch, { passive: true });

    // ── the page notices when you leave
    const title = document.title;
    const onVis = () => (document.title = document.hidden ? "come back…" : title);
    document.addEventListener("visibilitychange", onVis);

    // ── touching the light
    let pulseAt = -1e9, orbScreen = { x: 0.5, y: 0.5, r: 0.05 }, tNow = 0;
    const touch = () => {
      if (tNow < 26.5 || performance.now() - pulseAt < 3000) return;
      pulseAt = performance.now();
      sound.chime();
      stage.classList.add("is-touched");
      window.setTimeout(() => document.getElementById("beyond")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }), 1500);
      window.setTimeout(() => stage.classList.remove("is-touched"), 3200);
    };
    touchRef.current = touch;
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("button, a")) return;
      const r = stage.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - orbScreen.x, dy = (e.clientY - r.top) / r.height - orbScreen.y;
      if (Math.hypot(dx * (r.width / r.height), dy) < orbScreen.r * 2.4) touch();
    };
    stage.addEventListener("click", onClick);

    // fear state
    let fear = 0, blackAt = -1e9, figVis = 0, figSeen = 0, lastFigUp = false, cutUntil = 0, nextCut = performance.now() + 3000;
    let lampsOut = 0, endAt = -1, blinkAt = 0;
    const armed = { door: true, reflect: true, eye: true };

    loadManifest().then((m) => {
      if (cancelled) return;
      if (!m) return setEmpty(true);
      store = new FrameStore(m.count, saveData ? "mobile" : "desktop", (n, total) => {
        if (cancelled) return;
        setLoaded(n / Math.ceil(total / 8));
        if (n >= Math.ceil(total / 8)) setReady(true);
      });
      store.load();

      let current = 0, lastP = 0, last = performance.now(), lastCh = -1, lastTc = "";
      const set = (k: string, v: number) => stage.style.setProperty(k, v.toFixed(3));
      const lines = [...stage.querySelectorAll<HTMLElement>(".aj__line")];

      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const r = track.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return; // off screen: rest
        const target = clamp(-r.top / Math.max(1, track.offsetHeight - window.innerHeight));
        // at the doors the scroll gets heavy, as if something is pushing back
        const tt = timeAt(target);
        const heavy = HEAVY.some(([a, b]) => tt > a && tt < b) && target > current;
        current += (target - current) * (1 - Math.exp(-dt * (reduced ? 30 : heavy ? 1.6 : 5)));
        if (Math.abs(target - current) < 0.00005) current = target;
        const p = current;
        const speed = Math.abs(p - lastP) / Math.max(dt, 1e-3);
        lastP = p;
        const t = timeAt(p);
        tNow = t;
        const tension = keys(TENSION, t);

        // ── fear: spikes decay; the scares are one-shot per pass and re-arm when you go back
        fear *= Math.exp(-dt * 1.6);
        const scare = (amt: number, sting = 1) => {
          fear = Math.max(fear, amt);
          sound.sting(sting);
        };
        // the light dies at the door
        if (!armed.door && t < 6.0) armed.door = true;
        if (armed.door && t > 6.75 && t < 7.6) {
          armed.door = false;
          blackAt = now;
          sound.sting(1);
        }
        const since = (now - blackAt) / 1000;
        const black = reduced ? 0 : since < 0.95 ? 1 : since < 1.4 ? 1 - (since - 0.95) / 0.45 : 0;
        if (since > 0.95 && since < 1.0) fear = Math.max(fear, 1);
        // the reflection shows itself
        if (!armed.reflect && t < 11.4) armed.reflect = true;
        if (armed.reflect && t > 12.3 && t < 15) { armed.reflect = false; scare(0.7, 0.8); }
        // the eye opens
        if (!armed.eye && t < 27.8) armed.eye = true;
        if (armed.eye && t > 28.9) { armed.eye = false; scare(0.6, 0.7); }

        // ── the light: your pointer, or a slow wander when nobody is holding it
        const idle = now - ptr.moved > 2600;
        let tx = idle ? 0.5 + Math.sin(now / 2300) * 0.34 : ptr.x; // wide, so the middle of the corridor is often left dark
        let ty = idle ? 0.52 + Math.sin(now / 1700) * 0.12 : ptr.y;
        // something on the other side of the keyhole pulls your light towards it
        const pull = smooth(7.6, 9.4, t) * (1 - smooth(9.9, 10.5, t));
        const sa0 = W / H, va0 = 16 / 9;
        const khx = sa0 > va0 ? KEYHOLE.x : (KEYHOLE.x - 0.5) * (va0 / sa0) + 0.5;
        const khy = sa0 > va0 ? (KEYHOLE.y - 0.5) * (sa0 / va0) + 0.5 : KEYHOLE.y;
        tx += (khx - tx) * pull * 0.85;
        ty += (khy - ty) * pull * 0.85;
        const ease = 1 - Math.exp(-dt * (idle ? 1.2 : 7));
        ptr.lx += (tx - ptr.lx) * ease;
        ptr.ly += (ty - ptr.ly) * ease;
        if (emberRef.current) emberRef.current.style.transform = `translate(${ptr.lx * W}px, ${ptr.ly * H}px)`;

        // ── chapters, timecode
        const ch = chapterAt(t);
        if (ch !== lastCh) {
          lastCh = ch;
          stage.dataset.ch = String(ch);
          if (chRef.current) chRef.current.textContent = `${CHAPTERS[ch].n} — ${CHAPTERS[ch].name}`;
        }
        const code = tc(t);
        if (code !== lastTc && tcRef.current) {
          lastTc = code;
          tcRef.current.textContent = code;
        }

        // ── the lantern is dying: it sputters, and now and then it goes out for a moment (never faster than ~2 Hz)
        if (!reduced && now > nextCut && (t < 6.6 || (t > 19.8 && t < 29))) {
          cutUntil = now + 110 + Math.random() * 220;
          nextCut = cutUntil + 2200 + Math.random() * 4200;
        }
        const cut = now < cutUntil;
        const lampStrength = cut ? 0.06 : (t < 7 ? 0.82 : t > 10.6 && t < 16.8 ? 0.65 : 0.95) * (0.92 + 0.08 * Math.sin(now / 95));

        // ── something at the end of the corridor: there only when you're not looking at it
        const fW = keys(DOOR_W, t), fFoot = keys(DOOR_FOOT, t);
        const fH = Math.min((fFoot - KEYHOLE.y) * 2.05 * (1 + Math.min(figSeen, 4) * 0.07), fFoot - 0.16); // a little closer each time, head below the frame's top
        const fx = KEYHOLE.x - fW * 0.06; // right in front of the keyhole: when it's there, the light is gone
        const figWin = 1 - smooth(5.9, 6.5, t); // there from the first second
        const fsx = sa0 > va0 ? fx : (fx - 0.5) * (va0 / sa0) + 0.5;
        const fsy = sa0 > va0 ? (fFoot - fH * 0.5 - 0.5) * (sa0 / va0) + 0.5 : fFoot - fH * 0.5;
        const looking = Math.hypot((ptr.lx - fsx) * sa0, ptr.ly - fsy) < 0.3 && !cut;
        const figTarget = looking ? 0 : figWin;
        figVis += (figTarget - figVis) * (1 - Math.exp(-dt * (figTarget > figVis ? 1.4 : 16)));
        const up = figVis > 0.6;
        if (up && !lastFigUp) figSeen++;
        if (!up && lastFigUp && looking) fear = Math.max(fear, 0.45); // it vanished as your light found it
        lastFigUp = up;
        if (t < 0.3) figSeen = 0;

        // ── in the water: it stands in the reflection, broken up by your ripples
        const sw = keys(SEA_WATER, t), sdw = keys(SEA_DOOR_W, t), sdh = keys(SEA_DOOR_H, t);
        const rx = 0.5 + sdw * 1.2;
        const rsx = sa0 > va0 ? rx : (rx - 0.5) * (va0 / sa0) + 0.5;
        const rsy = sa0 > va0 ? (sw + sdh * 0.5 - 0.5) * (sa0 / va0) + 0.5 : sw + sdh * 0.5;
        const disturb = clamp(1 - Math.hypot((ptr.lx - rsx) * sa0, ptr.ly - rsy) / 0.25);
        const rVis = win4([11.7, 12.4, 15.7, 16.3], t) * (1 - disturb * 0.7);

        // ── the hall's lamps die, one by one, while you stand there
        if (t > 29.2) {
          if (endAt < 0) endAt = now;
          lampsOut = Math.min(6, (now - endAt) / 900);
        } else {
          endAt = -1;
          lampsOut = Math.max(0, lampsOut - dt * 4);
        }
        const touched = (now - pulseAt) / 1000;
        const allOut = touched >= 0 && touched < 3 ? Math.min(8, 6 + touched * 6) : lampsOut;

        // ── the eye in the orb: follows your light, blinks, opens wide when you touch it
        if (now > blinkAt + 4500 + Math.random() * 3000) blinkAt = now;
        const blink = Math.max(0, 1 - Math.abs(now - blinkAt - 90) / 90);
        const eyeOpen = touched >= 0 && touched < 3 ? 1.15 : 1 - blink * 0.97;

        // ── the page notices when you stop
        const idleFor = (now - active) / 1000;
        if (idleRef.current) {
          idleRef.current.style.opacity = String(clamp((idleFor - 9) / 1.5) * (t > 0.5 ? 1 : 0));
          idleRef.current.style.transform = `translate(${ptr.lx * W}px, ${ptr.ly * H + 40}px)`;
        }

        // ── words in the dark
        const ws = whisperSet(t);
        if (ws !== wordSet) paintWords(ws);
        if (ws >= 0) {
          // look at a word, look away, look back: it has changed
          let changed = false;
          WHISPERS[ws].words.forEach((wd, i) => {
            if (!wd.alt || swapped.has(i)) return;
            const lit = Math.hypot((ptr.lx - wd.x) * sa0, ptr.ly - wd.y) < 0.16 && !cut;
            if (lit) litAt.set(i, now);
            else if (litAt.has(i) && now - litAt.get(i)! > 1400) { swapped.add(i); changed = true; }
          });
          if (changed) paintWords(ws);
        }
        const whisper = ws >= 0 ? smooth(WHISPERS[ws].win[0] - 0.4, WHISPERS[ws].win[0] + 0.3, t) * (1 - smooth(WHISPERS[ws].win[1] - 0.3, WHISPERS[ws].win[1] + 0.4, t)) : 0;

        // ── interface
        set("--p", p);
        set("--intro", 1 - smooth(0.15, 1.3, t));
        set("--cut", cut ? 1 : 0);
        set("--hint", 1 - smooth(0, 0.02, p));
        set("--end", smooth(26.6, 29.4, t));
        lines.forEach((el, i) => el.style.setProperty("--k", win4(LINES[i].win, t).toFixed(3)));

        // the orb on screen (for the click, and the "touch the light" label)
        const sa = W / H, va = 16 / 9;
        const ox = sa > va ? ORB.x : (ORB.x - 0.5) * (va / sa) + 0.5;
        const oy = sa > va ? (ORB.y - 0.5) * (sa / va) + 0.5 : ORB.y;
        const or = ORB.r * (sa > va ? sa : va);
        orbScreen = { x: ox, y: oy, r: or };
        stage.style.setProperty("--orb-x", `${(ox * 100).toFixed(2)}%`);
        stage.style.setProperty("--orb-y", `${(oy * 100).toFixed(2)}%`);
        stage.style.setProperty("--orb-r", `${(or * H).toFixed(1)}px`);
        const near = t > 26 ? clamp(1 - (Math.hypot((ptr.lx - ox) * sa, ptr.ly - oy) - or) / 0.35) : 0;
        set("--near", near);
        sound.update(t, near, tension);
        stage.style.setProperty("--fear", Math.max(fear, tension * 0.25).toFixed(3));

        // ── the picture
        const fi = (t / FILM_SECONDS) * (m.count - 1);
        const img = store!.get(fi);
        if (!img) return;
        if (gl) {
          gl.setFrame(img as ImageBitmap);
          const pulse = (now - pulseAt) / 1600;
          gl.render({
            centerX: 0.5,
            dark: reduced ? darkAt(t) * 0.6 : darkAt(t),
            lamp: [ptr.lx, ptr.ly, lampStrength],
            whisper,
            water: smooth(10.9, 11.8, t) * (1 - smooth(16.3, 17.2, t)),
            mouse: [ptr.lx, ptr.ly],
            mirror: win4(REFLECTION.win, t),
            flood: [
              ...(t < 21 ? [1, 0.72, 0.4] : [0.45, 0.75, 1]) as [number, number, number],
              bump(10.15, 0.5, t) * 0.7 + bump(19.3, 0.45, t) * 0.5 + bump(23.0, 0.4, t) * 0.4,
            ],
            exposure: 1 + 0.09 * smooth(19.9, 19.97, t) * (1 - smooth(20.1, 21.6, t)),
            speed: reduced ? 0 : Math.min(1, speed * 5) * (1 - bump(10.15, 0.6, t)),
            orb: [ORB.x, ORB.y, ORB.r, smooth(24.8, 28.5, t) * (0.45 + near * 0.9) * (touched >= 0 && touched < 3 ? 1.8 : 1)],
            pulse: [clamp(pulse), pulse >= 0 && pulse <= 1 ? 1 : 0],
            bars: 0.1 * (1 - smooth(0, 0.045, p)),
            flicker: reduced ? 0 : t < 9.2 ? 1 : t > 19.8 && t < 23 ? 0.6 : 0.25,
            figure: [fx, fFoot, fH, reduced ? figWin * 0.6 : figVis],
            rfigure: [rx, sw, sdh * 1.35, rVis],
            eyes: [win4([20.4, 21.1, 22.4, 22.9], t), smooth(27.4, 28.8, t)],
            lampsOut: allOut,
            eye: [
              clamp((ptr.lx - ox) * 2.2, -1, 1),
              clamp((ptr.ly - oy) * 2.2, -1, 1),
              eyeOpen,
              smooth(28.0, 29.4, t),
            ],
            fear: reduced ? 0 : Math.max(fear, tension * 0.18),
            breath: [reduced ? 0.2 : 0.15 + tension * 0.55, 1.1 + tension * 2.4],
            black: Math.max(black, touched > 1.0 && touched < 3 ? clamp((touched - 1.0) / 0.5) : 0),
            pull: reduced ? 0 : pull,
          });
        } else if (ctx2d) {
          const cw = canvas.width, chh = canvas.height;
          const s = Math.max(cw / img.width, chh / img.height);
          ctx2d.drawImage(img, (cw - img.width * s) / 2, (chh - img.height * s) / 2, img.width * s, img.height * s);
        }
      };
      raf = requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("touchstart", onTouch);
      stage.removeEventListener("touchmove", onTouch);
      stage.removeEventListener("click", onClick);
      window.removeEventListener("scroll", poke);
      document.removeEventListener("visibilitychange", onVis);
      document.title = title;
      store?.dispose();
      gl?.dispose();
    };
  }, []);

  useEffect(() => sound.subscribe(setSoundOn), []);
  const toggleSound = () => void sound.toggle();

  return (
    <section ref={trackRef} className="aj" style={{ height: `${TRACK_VH}vh` }} aria-label="ajar — a film you walk through">
      <div ref={stageRef} className="aj__stage" data-ch="0">
        <canvas ref={canvasRef} className="aj__film" aria-hidden="true" />
        <span ref={emberRef} className="aj__ember" aria-hidden="true" />
        <p ref={idleRef} className="aj__idle" aria-hidden="true">you stopped.</p>

        {/* top: the name, where you are, sound */}
        <header className="aj__top">
          <a className="aj__brand" href="#top">ajar</a>
          <span ref={chRef} className="aj__chapter">I — The corridor</span>
          <button className={`aj__sound ${soundOn ? "is-on" : ""}`} onClick={toggleSound} aria-pressed={soundOn}>
            <span className="aj__wave" aria-hidden="true"><i /><i /><i /></span>
            {soundOn ? "Sound on" : "Sound off"}
          </button>
        </header>

        {/* arrival */}
        <div className="aj__intro">
          <p className="aj__kicker">Don't let the light go out</p>
          <h1 className="aj__lede">
            Some doors are <br />
            meant to be <em>found.</em>
          </h1>
        </div>
        <p className="aj__hint">
          <span>Scroll to step inside</span>
          <span className="aj__hint-move">Move to carry the light</span>
          <span className="aj__hint-touch">Touch to carry the light</span>
        </p>

        {/* the lines that arrive at each pause, one letter at a time */}
        {LINES.map((l, i) => (
          <p key={i} className="aj__line" aria-hidden="true" style={cssVars({ "--n": l.text.length })}>
            {/* letters are grouped by word, so a line only ever breaks between words */}
            {l.text.split(" ").map((word, wi, all) => {
              const start = all.slice(0, wi).reduce((n, w) => n + w.length + 1, 0);
              return (
                <span key={wi} className="aj__word">
                  {[...word].map((ch, j) => <span key={j} style={cssVars({ "--i": start + j })}>{ch}</span>)}
                  {wi < all.length - 1 && <span style={cssVars({ "--i": start + word.length })}>{"\u00a0"}</span>}
                </span>
              );
            })}
          </p>
        ))}

        {/* the light */}
        <div className="aj__end">
          <h2 className="aj__title" aria-label="ajar">
            {[..."ajar"].map((ch, j) => <span key={j} style={cssVars({ "--i": j })}>{ch}</span>)}
          </h2>
          <p className="aj__tagline">It has been waiting for you.</p>
        </div>
        <button ref={ctaRef} className="aj__touch" onClick={() => touchRef.current()}>
          Touch the light
        </button>

        {/* bottom: chapters as a book's contents, and the film's timecode */}
        <footer className="aj__foot" aria-hidden="true">
          <ol className="aj__contents">
            {CHAPTERS.map((c, i) => <li key={i} data-i={i}>{c.n}</li>)}
          </ol>
          <span className="aj__tc"><span ref={tcRef}>00:00</span> / 00:30</span>
        </footer>

        {/* preloader */}
        <div className={`aj__pre ${ready ? "is-done" : ""}`} aria-hidden={ready}>
          <p className="aj__pre-word">ajar</p>
          <p className="aj__pre-note">the door is opening — {Math.round(Math.min(1, loaded) * 100)}%</p>
        </div>
        {empty && (
          <div className="aj__empty">
            <p>No frames yet.</p>
            <p>Run <code>npm run frames</code> to turn <code>source/film.mp4</code> into the sequence.</p>
          </div>
        )}
      </div>
    </section>
  );
}
