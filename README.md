<div align="center">

<img src="docs/screens/h01-corridor.jpg" alt="ajar — No. 9 Ashgrove Lane: a dark corridor, a figure with pale eyes standing at the end, and 'we did.' glowing under your lantern" width="100%"/>

# *ajar*

### *Some doors are meant to be found.*

> *"Constable R. Hale, called to No. 9 Ashgrove Lane at a quarter to midnight, found the front door open 'about a hand's width' and an oil lamp lit in the hall. Nine names are written in the visitor's register. Every one of them is struck out in red ink. Line 10 is empty."*

A 30-second psychological horror film you don't watch — **you walk through it**.  
Your cursor is a dying lantern in a pitch-black house, and something is inside with you.  
**You only ever see it when you aren't looking.**

**React 19** · **TypeScript** · **Vite** · **WebGL2** · **Web Audio** · **zero animation libraries**

<img src="docs/demo.gif" alt="Walking through ajar: from the dark corridor, keyhole, drowned room, library, and the orb's eye into the 1931 case file of No. 9 Ashgrove Lane" width="100%"/>

<sub>▶ Full-quality recording: <a href="docs/demo.mp4"><code>docs/demo.mp4</code></a></sub>

</div>

---

## Contents

1. [The premise](#1-the-premise)
2. [Enter the house](#2-enter-the-house)
3. [Act I — The walk (Chapters I–VI)](#3-act-i--the-walk-chapters-ivi)
4. [Act II — The case file (Folios VII–XIII)](#4-act-ii--the-case-file-folios-viixiii)
5. [What makes it frightening](#5-what-makes-it-frightening)
6. [How the house works, step by step](#6-how-the-house-works-step-by-step)
   - [6.1 The seamless film](#61-the-seamless-film)
   - [6.2 Progressive frame loading](#62-progressive-frame-loading)
   - [6.3 Heavy doors & the beat map](#63-heavy-doors--the-beat-map)
   - [6.4 One WebGL2 pass in the dark](#64-one-webgl2-pass-in-the-dark)
   - [6.5 Whispers that rewrite themselves](#65-whispers-that-rewrite-themselves)
   - [6.6 Live procedural sound (zero audio files)](#66-live-procedural-sound-zero-audio-files)
7. [Design system & typography](#7-design-system--typography)
8. [Phones, accessibility & safety](#8-phones-accessibility--safety)
9. [Project structure](#9-project-structure)
10. [Customise](#10-customise)
11. [Credits](#11-credits)

---

## 1. The premise

Most horror websites play a spooky video and put buttons over it. **`ajar`** treats **your attention as the trigger**:

- **The corridor watches where you look.** Your cursor is the only light source. Shine it on the figure at the end of the hall and it vanishes—look away, and it returns closer.
- **The walls remember.** Scratched whispers appear only inside your lantern's beam, and **change their words the moment your light leaves them**.
- **The doors resist you.** At three thresholds in the film, your scroll physically slows down, as though something on the other side is leaning against the door.
- **The darkness isn't the end.** Touch the glowing orb in the final chamber and the screen burns white into **the 1931 police dossier of No. 9, Ashgrove Lane**—where the ninth entry was left unsigned, and **Line 10 types your own arrival from your device's clock**.

---

## 2. Enter the house

```bash
npm install        # installs React and the self-hosted fonts
npm run dev        # http://localhost:5173
```

| Command | What it does |
|:---|:---|
| `npm run dev` | Local dev server with hot reload |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run frames` | Re-extract the 359 WebP frames from `source/film.mp4` (needs `ffmpeg` + bash; on Windows use Git Bash) |

> [!WARNING]
> **Sound is off by default** — toggle **Sound on** in the top-right corner when you enter. Floorboards, breathing behind you, a quickening heartbeat, an out-of-tune music box, pen scratches, two cellar knocks, and the final door slam are all **synthesised live in Web Audio** with zero audio files.

---

## 3. Act I — The walk (Chapters I–VI)

The hero (`src/hero/AjarHero.tsx`) is pinned for **`1000vh`** (ten screen-heights of scrolling). Scroll doesn't play the film evenly—it routes through `BEATS` (`src/hero/config.ts`), pausing where something is waiting to be found:

<p align="center"><img src="docs/timeline.svg" alt="Timeline of ajar Act I (1000vh): six chapters, beat pauses, heavy doors, WebGL2 shader layers, whispers, and Act II folios" width="100%"/></p>

### I · The corridor (`0.0s – 7.2s`)

| | |
|:---:|:---:|
| <img src="docs/screens/h01-corridor.jpg" alt="The corridor — pale eyes watching from the end of the hall while 'we did.' glows under your lantern"/> | <img src="docs/screens/h02-look-closer.jpg" alt="The corridor blackout — your lantern dies at the door and 'Look closer.' appears"/> |
| **Something at the end of the hall.** Your lantern sputters in near-darkness. A silhouette with pale eyes fades in when your light points away—and each time it returns, it is closer. Wall whispers shift behind your back: *`who left the light on?`* → *`we did.`*, *`don't knock.`* → *`don't look back.`* | **Blackout at the threshold.** When you reach the locked study door, your lantern cuts out completely. Silence, a single heartbeat, and two words in the dark: ***Look closer.*** |

### II · The keyhole (`7.2s – 10.6s`) and III · The drowned room (`10.6s – 16.4s`)

| | |
|:---:|:---:|
| <img src="docs/screens/h03-keyhole.jpg" alt="The keyhole — the frame and your light dragged through the scratched brass keyhole into gold"/> | <img src="docs/screens/h04-drowned.jpg" alt="The drowned room — cold moonlight over flooded floorboards, cursor ripples, and a figure standing only in the reflection"/> |
| **Pulled through.** Something on the other side drags your light—and the entire frame (`u_pull`)—into the scratched keyhole until warm gold floods the screen. | **The reflection is wrong.** A flooded ballroom under cold moonlight. Moving your cursor ripples the water. A figure stands upside down in the reflection with **nothing above the waterline**, and mirrored text in the ripples reads: ***`it is behind you`***. |

### IV · The door (`16.4s – 19.8s`) and V · The library (`19.8s – 23.4s`)

| | |
|:---:|:---:|
| <img src="docs/screens/h05-door-open.jpg" alt="The double doors swinging open by themselves — 'It was never locked.'"/> | <img src="docs/screens/h06-library.jpg" alt="The library — pairs of eyes glowing between the shelves and 'Not every shelf is a shelf.'"/> |
| **It was never locked.** The double doors swing open on their own. As the fear curve rises, the lens splits and bends around the edges. | **Eyes in the shelves.** Pairs of glints blink from the gaps between books and snap shut the instant your lantern approaches. Whispers warn *`every book here is about you`* → *`you are the last chapter`*, before a bookcase grinds aside. |

### VI · The light (`23.4s – 29.9s`)

<img src="docs/screens/h07-orb.jpg" alt="The round hall — a glowing orb with an iris tracking your cursor while the title 'ajar' settles above it" width="100%"/>

A round chamber lit by eight lamps and a single glowing orb. **Inside the glass is an iris** that tracks your lantern, blinks, and dilates as you draw near. While you stand there, the eight wall lamps die one by one. **Touch the light**: every lamp goes black, the eye opens wide, and the screen **burns white**.

---

## 4. Act II — The case file (Folios VII–XIII)

Touch the orb and you fall out of the dark into cold daylight, onto the **1931 police dossier of No. 9, Ashgrove Lane** (`src/archive/`). There are no section headings—every word belongs to an artefact in the file (a ledger, a broadsheet, a safelight wire, a blueprint, an index card), numbered continuously from **VII to XIII**.

### VII · The register (`Burn.tsx`)

<img src="docs/screens/a01-register.jpg" alt="Folio VII — The Register of Visitors for No. 9 Ashgrove Lane, nine names struck out in red ink, line 10 empty, and 'you are the tenth.' written in the margin" width="100%"/>

The white burn clears onto the house's visitor register (1931–2019). As you scroll, red ink strikes out all nine names one by one—**only three ever had a time written under *"Came out"* **. Line 10 is blank. In the margin, crimson handwriting reads: ***`you are the tenth.`***

### VIII · The newspaper (`FrontPage.tsx`) and IX · The darkroom (`Darkroom.tsx`)

| | |
|:---:|:---:|
| <img src="docs/screens/a02-herald.jpg" alt="Folio VIII — The Ashgrove Evening Herald, Tuesday March 3, 1931, with red pen circling the open front door"/> | <img src="docs/screens/a03-darkroom.jpg" alt="Folio IX — Red safelight darkroom with Roll 7 prints hanging on a wire and the Pryce family portrait"/> |
| **Tuesday, March 3, 1931.** *The Ashgrove Evening Herald* reports a family of four vanished—supper laid, lamp trimmed and lit, front door ajar *"about a hand's width"*, cellar search halted *"on account of the stairs"*. A red pen circles the door (*`the door was never closed`*) and the upper window (*`who lit this?`*). | **Safelight red.** Masking tape in grease pencil reads: *`Roll 7 — Hale. 12 exposed, 4 printed. They came out wrong.`* Five prints slide along a wire and develop out of white paper—ending on the **Pryce family portrait**, where a red ring finds **a figure standing in the doorway behind them**. |

### X · The plan (`FloorPlan.tsx`) and XI · The witnesses (`Witnesses.tsx`)

| | |
|:---:|:---:|
| <img src="docs/screens/a04-blueprint.jpg" alt="Folio X — 1929 surveyor's blueprint of No. 9 Ashgrove Lane showing 12 + 1 = 13 and the red route ending in Room 13"/> | <img src="docs/screens/a05-witnesses.jpg" alt="Folio XI — Witness Form 9, telegram, keyhole photo, and letter connected by a taut red thread"/> |
| **12 + 1 = 13.** The 1929 surveyor's blueprint draws itself wall by wall. In the margin, a red pencil recalculates the rooms: **12 surveyed in 1929, + 1?, 13 counted in March 1931**. The red trace of your own walk ends inside **Room 13** (*`not on the deed — do not enter`*)—followed by **two knocks** from the other side. | **The red thread.** A redacted witness form, a telegram sent *five days after the family vanished*, a letter home (*`twelve` struck out for `thirteen` steps at night*), and a scratched keyhole photograph land on the desk. **Every witness wrote the same thing**—it used their name—and a red thread pulls taut between them. |

### XII · The rules (`Rules.tsx`) and XIII · The door (`FinalDoor.tsx`)

| | |
|:---:|:---:|
| <img src="docs/screens/a06-rules.jpg" alt="Folio XII — An index card pinned inside the front door with five handwritten rules, Rule 5 rewritten in red: 'It already knows your name.'"/> | <img src="docs/screens/a07-final-door.jpg" alt="Folio XIII — The glowing doorway from the drowned room with two eyes in the gap and Line 10 typing your current local day and time"/> |
| **Pinned inside the front door.** The camera leans in line by line while the same hand writes five rules (*Never knock. If the light goes out, stand still and count to ten. Don't count the stairs...*). Rule 5 (*`do not answer.`*) is struck through in red: ***`It already knows your name.`*** Then the lights go out: *It has always known.* | **Line 10 writes itself.** Standing before the doorway from the drowned room, a torn strip of the register types your own entry from **your device's live clock** (*`"You — Wednesday, 6.11 in the evening"`*—nothing is stored or sent). Step near and **two eyes open in the gap**. Step inside: **the door slams**, the house shakes, and you are pulled all the way back to **Chapter I**. |

---

## 5. What makes it frightening

| Mechanism | How the house uses it |
|:---|:---|
| **The dying lantern** | Your cursor is your only light. It sputters, dims, and occasionally cuts out (capped below ~2 Hz). Leave it untouched and it wanders blindly on its own. |
| **Peripheral dread** | `u_figure` in the corridor fades in when your light is pointed elsewhere and vanishes the instant your beam lands on it—each time standing closer to the door. |
| **The wrong reflection** | In the drowned room, `u_rfigure` draws an inverted silhouette inside your water ripples with nothing standing above the surface. |
| **The page notices you** | Stay still in the dark for 10 seconds and ***`you stopped.`*** whispers beneath your lantern. Switch browser tabs and the tab title becomes ***`come back…`***. |
| **Live-clock haunting** | Folio XIII reads `new Date()` locally in the browser to write your exact arrival day and time onto Line 10 of the visitor's register, leaving the *"Came out"* column blank. |

---

## 6. How the house works, step by step

### 6.1 The seamless film

`source/film.mp4` (**29.92 s**, 1280×720) was built from three clips (`source/scenes/01-corridor.mp4`, `02-drowned-room.mp4`, `03-library.mp4`), each generated from the last frame of the clip before it so the walk through the corridor, keyhole, drowned room, double doors, library, and round hall flows as one continuous descent.

### 6.2 Progressive frame loading

A `<video>` element cannot be scrubbed accurately frame-by-frame by scroll. `scripts/extract-frames.sh` splits the film into **359 WebP frames** (`public/frames/desktop/` at 1280px and `public/frames/mobile/` at 720px). `src/hero/FrameStore.ts` streams them in passes—every **8th frame first**, then every 4th, 2nd, and the rest—decoded off the main thread with `createImageBitmap`, while `get(i)` always returns the nearest loaded frame so scrubbing never flashes blank.

### 6.3 Heavy doors & the beat map

`tick()` in `src/hero/AjarHero.tsx` runs one `requestAnimationFrame` loop that eases raw scroll `target` toward `current`, slowing down inside the three `HEAVY` door windows (`[6.55, 7.4]`, `[16.85, 17.5]`, `[21.6, 22.35]` in `src/hero/config.ts`) before mapping progress through `BEATS`:

```mermaid
flowchart LR
  S["Scroll + Heavy Doors (HEAVY)"] --> P["eased progress p (0 → 1)"]
  P --> B["timeAt(p) via BEATS → film time t"]
  B --> F["FrameStore.get() → nearest WebP"]
  I["Pointer / Idle Lantern + TENSION"] --> U["Shader Uniforms<br/>u_lamp · u_figure · u_eyes · u_eye · u_fear · u_pull"]
  F --> G["WebGL2 Single-Pass Fragment Shader"]
  U --> G
  B --> A["Web Audio Synthesizer (sound.ts)"]
  B --> D["DOM Variables + Mutating Whispers (text → alt)"]
```

### 6.4 One WebGL2 pass in the dark

Everything atmospheric in Act I is drawn in a single full-screen fragment shader (`src/hero/shaders.ts`, wrapped by `src/hero/Renderer.ts`):

- **Darkness & lantern (`u_dark`, `u_lamp`):** Darkens the film according to `darkAt(t)` and carves out a flickering warm pool around the cursor.
- **Corridor figure & drowned reflection (`u_figure`, `u_rfigure`):** Procedural silhouettes composited in video UV space, distorted by pointer water ripples in the drowned room.
- **Shelf eyes & dying hall lamps (`u_eyes`, `u_lampsOut`):** Pairs of glints placed between library shelves that close as `u_lamp` approaches, and eight hall lamps extinguished sequentially before the end.
- **Orb iris & fear (`u_eye`, `u_fear`, `u_breath`):** A procedural iris inside the orb that follows `u_lamp`, dilates on hover, splits RGB channels outward during scares (`u_fear`), and breathes the vignette darkness (`u_breath`).

### 6.5 Whispers that rewrite themselves

`drawWords()` in `src/hero/AjarHero.tsx` renders an offscreen 2D canvas into `u_text`:
- **Red channel:** `WHISPERS` (`src/hero/config.ts`), revealed by the shader only where your lantern beam falls. `AjarHero.tsx` tracks which whispers you have lit—once your light leaves a phrase, it repaints `u_text` with `wd.alt` (*`don't knock.`* → *`don't look back.`*).
- **Green channel:** `REFLECTION.text` (*`it is behind you`*), drawn flipped vertically (`scale(1, -1)`) inside the water plane.

### 6.6 Live procedural sound (zero audio files)

`src/hero/sound.ts` builds an entire Web Audio graph from filtered noise buffers and oscillators routed through a `duck` gain node (so the house can drop into dead silence a split-second before a scare):

| Moment | Synthesised sound |
|:---|:---|
| **Act I — The walk** | Breathing room tone · floorboards creaking per scroll step · keyhole air rush · water drips · double doors swinging · shelf grinding · rising fear drone · accelerating heartbeat · dissonant sting · out-of-tune library music box · orb hum & whisper |
| **Act II — The case file** | Pen scratches across paper · ticking clock · mirror hum · planchette scrape · footsteps on cellar stairs · two knocks from Room 13 · heavy door slam |

---

## 7. Design system & typography

| Surface | Typefaces | Colour palette |
|:---|:---|:---|
| **Act I — The film** | **IM Fell English** & **IM Fell English SC** (digitised from type cut in the 1670s—uneven and old, like a house keeping a secret) | Near-black `#07080b` · parchment `#efe3cc` · candle `#ffcf8a` · cold moonlight |
| **Act II — The case file** | **UnifrakturMaguntia** (blackletter masthead) · **Old Standard TT** (news columns) · **Special Elite** (typewriter) · **IM Fell Italic** (red ink notes) | Bone paper `#ece3d0` · red ink `#b3261e` · blueprint `#173a68` · safelight red |

All fonts are **self-hosted** via `@fontsource/*` packages—no external font requests are made at runtime.

---

## 8. Phones, accessibility & safety

<img src="docs/mobile-strip.jpg" alt="ajar on mobile (390×844): corridor, drowned room, orb, visitor register, blueprint, and final doorway" width="100%"/>

- **Phones:** Uses the full `1280px` frame set by default (falling back to `720px` `public/frames/mobile/` only when *Save-Data* is enabled), renders up to `2×` DPR, pans a portrait camera crop (`portraitCenter()` in `AjarHero.tsx`) to follow the keyhole, figure, and orb, lets the lantern wander softly between touches, and uses a two-tap interaction on the final doorway (first tap draws closer and reveals the eyes; second tap slams the door).
- **Visual safety:** Zero gore, and the lantern's sputter is rate-limited so it never strobes faster than ~2 Hz.
- **Reduced motion:** Visitors with `prefers-reduced-motion: reduce` get steady scroll tracking, no lantern flicker cuts, no lens split/jolts, no screen shake on the door slam, and gentler transitions.
- **No WebGL2 fallback:** Falls back cleanly to a 2D `<canvas>` scrub if WebGL2 is unavailable.

---

## 9. Project structure

```text
ajar/
├── index.html                  meta tags, theme colour, manifest preload
├── source/
│   ├── film.mp4                joined 29.92 s film
│   └── scenes/                 01-corridor.mp4 · 02-drowned-room.mp4 · 03-library.mp4
├── scripts/extract-frames.sh   film → 359 WebP frames (desktop + mobile)
├── docs/                       README screenshots, demo GIF/MP4, mobile strip, timeline SVG
├── public/
│   ├── frames/desktop|mobile/  359 × WebP + manifest.json
│   ├── archive/                newspaper halftone, Pryce family portrait, keyhole, film stills
│   └── poster.webp             opening corridor still behind the preloader
└── src/
    ├── App.tsx                 AjarHero → Archive
    ├── fonts.ts                IM Fell English + SC
    ├── styles.css              film stage, preloader, whisper & HUD styling
    ├── lib/scroll.ts           shared scroll-to-CSS-variable observer (--sp)
    ├── hero/
    │   ├── AjarHero.tsx        beat loop, lantern, whisper swaps, idle & tab-blur reactions
    │   ├── config.ts           BEATS, CHAPTERS, LINES, WHISPERS, TENSION, HEAVY, darkAt()
    │   ├── shaders.ts          WebGL2 pass (lantern, figure, reflection, eyes, orb, fear, pull)
    │   ├── Renderer.ts         WebGL2 setup & texture uploads
    │   ├── FrameStore.ts       multi-pass WebP loader & nearest-frame fallback
    │   └── sound.ts            procedural Web Audio engine
    └── archive/
        ├── Archive.tsx         case file wrapper, inverting folio bar (VII–XIII), house hum
        ├── Burn.tsx            VII  — white burn & 9-name visitors' register
        ├── FrontPage.tsx       VIII — The Ashgrove Evening Herald (March 3, 1931)
        ├── Darkroom.tsx        IX   — safelight wire & developing Roll 7 prints
        ├── FloorPlan.tsx       X    — 1929 surveyor's blueprint & 12 + 1 = 13 (Room 13)
        ├── Witnesses.tsx       XI   — witness desk & live DOM-tracked red thread
        ├── Rules.tsx           XII  — pinned door card & rewriting Rule 5
        ├── FinalDoor.tsx       XIII — live local clock Line 10, eyes in gap, slam & rewind
        ├── fonts.ts            UnifrakturMaguntia, Old Standard TT, Special Elite
        └── archive.css         case file paper, ink, blueprint, and darkroom styles
```

---

## 10. Customise

| Change | Where |
|:---|:---|
| Paused lines (`Look closer.`, `It was never locked.`, etc.) | `LINES` in `src/hero/config.ts` |
| Whispers & what they rewrite into when you look away | `WHISPERS` (`text`, `alt`) in `src/hero/config.ts` |
| Upside-down water text in the drowned room | `REFLECTION` in `src/hero/config.ts` |
| Fear tension curve & heavy-door resistance | `TENSION` & `HEAVY` in `src/hero/config.ts` |
| Darkness curve across the film | `darkAt()` in `src/hero/config.ts` |
| Beat pauses & scroll track length | `BEATS` & `TRACK_VH` in `src/hero/config.ts` |
| Visitors in the register | `VISITORS` in `src/archive/Burn.tsx` |
| Darkroom prints | `PRINTS` in `src/archive/Darkroom.tsx` |
| Blueprint rooms & annotations | `WALLS` & `LABELS` in `src/archive/FloorPlan.tsx` |
| Pinned door rules | `RULES` in `src/archive/Rules.tsx` |

---

## 11. Credits

- **Design & code:** Alok Yadav · [github.com/MVPAlok](https://github.com/MVPAlok)
- **Film:** Three Gemini clips (`01-corridor`, `02-drowned-room`, `03-library`), each generated from the last frame of the one before and joined seamlessly (`29.92 s`).
- **Archive photographs:** The Ashgrove Lane house, the Pryce family portrait, and the scratched keyhole, generated with Gemini.
- **Type:** IM Fell English, IM Fell English SC, UnifrakturMaguntia, Old Standard TT, and Special Elite (SIL Open Font License / Apache 2.0).
- **Engine:** Written from scratch in React 19, TypeScript, WebGL2, and Web Audio — zero animation, scroll, or 3D libraries.
