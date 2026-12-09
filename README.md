<div align="center">

# *ajar*

### *Some doors are meant to be found.*

> *"Constable R. Hale, called to No. 9 Ashgrove Lane at a quarter to midnight, found the front door open 'about a hand's width' and an oil lamp lit in the hall. Nine names are written in the visitor's register. Every one of them is struck out in red ink. Line 10 is empty."*

A 30-second psychological horror film you don't watch — **you walk through it**.  
Your cursor is a dying lantern in a pitch-black house, and something is inside with you.  
**You only ever see it when you aren't looking.**

**React 19** · **TypeScript** · **Vite** · **WebGL2** · **Web Audio** · **zero animation libraries**

</div>

---

## Contents

1. [Enter the house](#enter-the-house)
2. [Act I — The walk (Chapters I–VI)](#act-i--the-walk-chapters-ivi)
3. [Act II — The case file (Folios VII–XIII)](#act-ii--the-case-file-folios-viixiii)
4. [What makes it frightening](#what-makes-it-frightening)
5. [How it was built](#how-it-was-built)
6. [Design system & typography](#design-system--typography)
7. [Phones, accessibility & safety](#phones-accessibility--safety)
8. [Project structure](#project-structure)
9. [Customise](#customise)
10. [Credits](#credits)

---

## Enter the house

```bash
npm install        # installs React and the self-hosted fonts
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

The **359 WebP frames** (`public/frames/desktop` and `public/frames/mobile`) are already extracted. If you replace `source/film.mp4`, run `npm run frames` (requires `ffmpeg` and `bash`; on Windows use Git Bash).

> [!WARNING]
> **Sound is off by default** — toggle **Sound on** in the corner when you enter. Everything you hear—creaking floorboards, breathing behind you, a quickening heartbeat, an out-of-tune music box, and the final door slamming shut—is synthesised live in your browser with **zero audio files**.

---

## Act I — The walk (Chapters I–VI)

The hero (`src/hero/AjarHero.tsx`) is pinned for **`1000vh`**. Scroll doesn't play the film linearly—it maps through a **beat curve** (`BEATS` in `src/hero/config.ts`) that pauses where something is waiting to be discovered. At the doors, **the scroll physically grows heavy**, as though something on the other side is pushing back.

| Chapter | Film time | What waits in the dark |
|:---:|:---|:---|
| **I · The corridor** | `0.0s – 7.2s` | You arrive in near-darkness with a sputtering lantern. **Something stands at the end of the hall** in front of the keyhole, with pale eyes. It fades in only when your light looks away—shine your lantern on it and it vanishes, only to return **a little closer** each time. Words scratched into the walls shift once you look away: *`don't knock.`* becomes *`don't look back.`* At the door your light dies. Blackness, a heartbeat, then: ***Look closer.*** |
| **II · The keyhole** | `7.2s – 10.6s` | Something on the other side **drags your light**—and the entire frame—through the keyhole until warm gold floods the screen. |
| **III · The drowned room** | `10.6s – 16.4s` | A flooded ballroom under cold moonlight. Moving your cursor ripples the water. **The reflection is wrong:** a figure stands in the water beneath nothing at all, and the upside-down text in the ripples reads ***`it is behind you`***. |
| **IV · The door** | `16.4s – 19.8s` | The double doors swing open by themselves: ***It was never locked.*** As tension spikes, the lens splits and bends. |
| **V · The library** | `19.8s – 23.4s` | **Pairs of eyes glint between the shelves**, blinking and snapping shut when your lantern nears them. Whispers warn *`every book here is about you`*—then rewrite themselves to *`you are the last chapter`*. ***Not every shelf is a shelf.*** A bookcase grinds aside. |
| **VI · The light** | `23.4s – 29.9s` | A round hall lit by eight lamps and a glowing orb. **Inside the orb is an eye** that tracks your light and blinks. As you linger, the hall's lamps die one by one. **Touch the light**: the iris dilates wide, every lamp goes black, and you fall through. |

---

## Act II — The case file (Folios VII–XIII)

Touch the orb and the screen **burns white**. You step out of the darkness into cold daylight, onto the **1931 police dossier of No. 9, Ashgrove Lane** (`src/archive/`). It is printed on bone paper and marked in red ink—numbered continuously from the film's six chapters (**VII – XIII**).

| Folio | File | What the ink reveals |
|:---:|:---|:---|
| **VII** | **The register** (`Burn.tsx`) | The visitor's register of *No. 9, Ashgrove Lane* lies open from 1931 to 2019. Red ink strikes out all nine names one by one (*only three ever had a time written under "Came out"*). Line 10 is blank. In the margin: ***`you are the tenth.`*** |
| **VIII** | **The newspaper** (`FrontPage.tsx`) | *The Ashgrove Evening Herald* (Tuesday, March 3, 1931) lands on the desk: **a family of four vanishes**—supper laid, front door ajar *"about a hand's width"*, cellar search halted *"on account of the stairs"*. A red pen circles the open door (*`the door was never closed`*) and the upstairs window (*`who lit this?`*). |
| **IX** | **The darkroom** (`Darkroom.tsx`) | Safelight red. Masking tape in grease pencil reads: *`Roll 7 — Hale. 12 exposed, 4 printed. They came out wrong.`* Five prints slide along a wire and develop out of white paper—ending on the Pryce family portrait, where a red ring finds **a figure standing in the doorway behind them**. |
| **X** | **The plan** (`FloorPlan.tsx`) | The 1929 surveyor's blueprint draws itself room by room. In the margin, a sum in red pencil: **`12 + 1 = 13`**, with **13** circled hard. The red trace of your own walk ends inside **Room 13**—followed by **two knocks** from the other side. |
| **XI** | **The witnesses** (`Witnesses.tsx`) | A police statement, a telegram sent *five days after the family vanished*, a letter home, and a keyhole photograph land on the desk. **The same words are underlined in each**, and a red thread pulls taut between them. |
| **XII** | **The rules** (`Rules.tsx`) | An index card pinned inside the front door. The camera leans in as the same hand writes five rules (*Never knock. If the light goes out, stand still and count to ten. Don't count the stairs...*). Rule 5 (*do not answer*) is struck through: ***`It already knows your name.`*** Then the lights cut out. |
| **XIII** | **The door** (`FinalDoor.tsx`) | The glowing doorway from the drowned room stands full-screen beside a torn strip of the register. Line 10 types itself using **your real local clock** (*`"You — Wednesday, 6.01 in the evening"`*—nothing is stored or sent). Step near and **two eyes open in the gap**. Step through: **the door slams**, the screen shakes, and the page rewinds all the way back to **Chapter I**. |

---

## What makes it frightening

* **The dying lantern:** The film plays in near-darkness. Your light sputters and periodically cuts out; if you let go of the cursor, it drifts blindly through the dark.
* **Peripheral dread:** The silhouette in the corridor (`u_figure`) and the whispers (`WHISPERS` in `src/hero/config.ts`) are programmed to react to your attention—**whispers rewrite themselves after your light leaves them**, and the figure retreats the moment you look directly at it.
* **The wrong reflection:** In the drowned room, `u_rfigure` draws an inverted silhouette inside your water ripples with nothing standing above the waterline.
* **The page notices you:** Stand still in the dark for 10 seconds and ***`you stopped.`*** whispers beneath your lantern. Switch browser tabs and the tab title changes to ***`come back…`***.
* **Live procedural audio (`src/hero/sound.ts`):** Room tone, floorboard creaks tied to scroll velocity, water drips, a rising fear drone, a heartbeat that accelerates with the tension curve, silence right before a scare (`duck` node), pen scratches across paper, cellar footsteps, two knocks, and a heavy door slam.

---

## How it was built

One `requestAnimationFrame` loop in `AjarHero.tsx` drives the film without triggering React re-renders while you scroll:

```mermaid
flowchart LR
  S["Scroll + Tension Curve"] --> P["p (with heavy resistance at doors)"]
  P --> B["BEATS -> film time t (0..29.92s)"]
  B --> F["FrameStore.get() -> nearest decoded WebP"]
  I["Pointer / Idle Light + Fear Curve"] --> U["Shader Uniforms<br/>u_lamp, u_figure, u_eyes, u_eye, u_fear, u_pull"]
  F --> G["WebGL2 Single-Pass Fragment Shader"]
  U --> G
  B --> A["Web Audio Synthesizer (sound.ts)"]
  B --> D["DOM Variables + Whispers (text -> alt)"]
```

* **Progressive frame streaming (`FrameStore.ts`):** Loads every 8th frame first so you can enter the corridor almost immediately, then fills in every 4th, 2nd, and remaining frame in the background using `createImageBitmap`.
* **Single-pass WebGL2 shader (`src/hero/shaders.ts`):** Packs hidden whispers into the red channel and mirrored water reflections into the green channel of `u_text`, then composites the dying lantern, silhouette, reflection, blinking shelf eyes, dying hall lamps, tracking orb iris, chromatic lens split (`u_fear`), breathing darkness (`u_breath`), and keyhole pull (`u_pull`) in one pass.
* **Real-time case file (`src/archive/`):** Uses `IntersectionObserver`, scroll-pinned progress (`--sp` in `src/lib/scroll.ts`), SVG path-length ink strokes, CSS variable paper development, and live DOM geometry tracking for the red witness thread.

---

## Design system & typography

| Surface | Fonts | Palette |
|:---|:---|:---|
| **Act I — The film** | **IM Fell English** & **IM Fell English SC** (cut in the 1670s—uneven, printed, like a house keeping a secret) | Near-black `#07080b`, parchment `#efe3cc`, candle `#ffcf8a`, cold moonlight |
| **Act II — The case file** | **UnifrakturMaguntia** (blackletter masthead), **Old Standard TT** (editorial columns), **Special Elite** (typewriter), **IM Fell Italic** (handwriting) | Bone paper `#ece3d0`, red ink `#b3261e`, blueprint blue `#173a68`, darkroom safelight red |

---

## Phones, accessibility & safety

* **Phones:** Uses the 720px frame set (`public/frames/mobile/`), caps canvas DPR at `1.25`, adapts the portrait camera crop (`portraitCenter()` in `AjarHero.tsx`) so the keyhole, figure, and orb stay framed, and lets you tap the final doorway once to lean close and once to step through.
* **Visual safety:** No gore, and the lantern flicker is capped so it never strobes faster than ~2 Hz.
* **Reduced motion:** Visitors with `prefers-reduced-motion: reduce` get steady scroll tracking, no lens splitting/jolts, no camera shake on the slam, and calmer transitions.
* **No WebGL2 fallback:** Falls back cleanly to a 2D canvas scrub if WebGL2 is unavailable.

---

## Project structure

```text
src/
├── App.tsx                 Act I (AjarHero) -> Act II (Archive)
├── fonts.ts                Self-hosted IM Fell English + SC
├── styles.css              Film stage, preloader, whisper & HUD styling
├── hero/
│   ├── AjarHero.tsx        Scroll beat loop, pointer lantern, whisper swaps, idle detection
│   ├── config.ts           BEATS, CHAPTERS, WHISPERS (text -> alt), TENSION, HEAVY, darkAt()
│   ├── shaders.ts          WebGL2 fragment shader (lantern, figure, reflection, eyes, orb, fear)
│   ├── Renderer.ts         WebGL2 program & texture management
│   ├── FrameStore.ts       Multi-pass WebP loader & nearest-frame fallback
│   └── sound.ts            Procedural Web Audio engine (zero audio files)
├── archive/
│   ├── Archive.tsx         Case file wrapper, folio bar (VII–XIII), ambient hum
│   ├── Burn.tsx            VII  — White burn & the 9-name visitors' register
│   ├── FrontPage.tsx       VIII — The Ashgrove Evening Herald (March 3, 1931)
│   ├── Darkroom.tsx        IX   — Safelight wire & developing prints
│   ├── FloorPlan.tsx       X    — 1929 surveyor's blueprint & 12 + 1 = 13
│   ├── Witnesses.tsx       XI   — Desk documents & live red thread
│   ├── Rules.tsx           XII  — Pinned door card & rewriting Rule 5
│   ├── FinalDoor.tsx       XIII — Real-time clock entry, eyes in the gap, door slam & rewind
│   ├── fonts.ts            UnifrakturMaguntia, Old Standard TT, Special Elite
│   └── archive.css         Case file paper, ink, blueprint, and darkroom styles
└── lib/scroll.ts           Shared scroll-to-CSS-variable observer

public/
├── frames/                 359 × WebP (desktop 1280px, mobile 720px) + manifest.json
├── archive/                Newspaper halftone, Pryce family portrait, keyhole, film stills
└── poster.webp             Opening still behind the preloader

source/
├── film.mp4                Joined 29.92s film
└── scenes/                 Three seamless clips: corridor, drowned room, library
```

---

## Customise

| What to change | Where |
|:---|:---|
| Paused lines (`Look closer.`, `It was never locked.`, etc.) | `LINES` in `src/hero/config.ts` |
| Whispers in the dark & what they mutate into | `WHISPERS` (`text`, `alt`) in `src/hero/config.ts` |
| Words mirrored in the drowned room | `REFLECTION` in `src/hero/config.ts` |
| Fear tension curve & heavy-door resistance | `TENSION` & `HEAVY` in `src/hero/config.ts` |
| Darkness curve across the film | `darkAt()` in `src/hero/config.ts` |
| Beat timings & scroll track length | `BEATS` & `TRACK_VH` in `src/hero/config.ts` |
| Visitors in the register | `VISITORS` in `src/archive/Burn.tsx` |
| Darkroom prints | `PRINTS` in `src/archive/Darkroom.tsx` |
| Blueprint rooms & annotations | `WALLS` & `LABELS` in `src/archive/FloorPlan.tsx` |
| Pinned door rules | `RULES` in `src/archive/Rules.tsx` |

---

## Credits

| Role | Credit |
|:---|:---|
| **Design & code** | Alok Yadav · [github.com/MVPAlok](https://github.com/MVPAlok) |
| **Film** | Three Gemini clips, each generated from the last frame of the one before and joined seamlessly |
| **Archive photographs** | The Ashgrove Lane house, the Pryce family portrait, and the keyhole, generated with Gemini |
| **Typography** | IM Fell English, IM Fell English SC, UnifrakturMaguntia, Old Standard TT, Special Elite (SIL Open Font License / Apache 2.0) |
