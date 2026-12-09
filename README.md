<div align="center">

<h1><i>ajar</i></h1>

<h3>Some doors are meant to be found.</h3>

<p>A 30-second horror film you don't watch, you <b>walk through</b>. Your cursor is a dying lantern in a dark house,<br/>
and something is in the house with you. You only ever see it when you aren't looking.</p>

<p><b>React 19</b> · <b>TypeScript</b> · <b>Vite</b> · <b>WebGL2</b> · <b>Web Audio</b> · <b>zero animation libraries</b></p>

</div>

## Run it

```bash
npm install        # also installs the fonts
npm run dev        # → http://localhost:5173
npm run build      # production build in dist/
```

The frames are already in `public/frames`. To use a different film, replace `source/film.mp4` and run `npm run frames` (needs ffmpeg; on Windows use Git Bash).

## The walk

| | Chapter | What happens |
|:---:|:---|:---|
| **I** | The corridor | **Something stands at the end of the hall**, in front of the keyhole, with pale eyes. It's only there when your light points away from it. Shine the light on it and it's gone, and each time it comes back it's a little closer. Words are **scratched into the walls**, and they change once you look away: *don't knock* becomes *don't look back*. At the door, your light dies. Blackness, a heartbeat, then ***Look closer.*** |
| **II** | The keyhole | Something on the other side **drags your light** and the whole frame into the keyhole, until gold pours over everything. |
| **III** | The drowned room | The water ripples under your cursor. **The reflection is wrong:** a figure stands in the water with nothing above it, and the upside-down words read *it is behind you*. |
| **IV** | The door | The doors open by themselves: ***It was never locked.*** The lens splits and bends. |
| **V** | The library | **Eyes in the shelves**, blinking, and closing when your light comes near. ***Not every shelf is a shelf.*** A bookcase slides aside. |
| **VI** | The light | **The orb has an eye, and it follows your light.** The hall's lamps go out one by one while you stand there. The title won't sit still. **Touch the light** and the eye opens wide, every lamp dies and you fall into the dark. |

The film pauses at each discovery and moves quickly between them. **At the doors the scroll gets heavy**, as if something on the other side is pushing back.

## Act II — The case file

Touch the light and the screen **burns white**. You come out of the dark into daylight, onto the police file of the house you just walked through. It's printed on paper and marked in red ink, light enough to read comfortably, and it gets darker on purpose only twice.

There are no section headings. Every word belongs to something in the file: a ledger, a stamp, a strip of tape, a pencil sum, a pinned card. The bar only shows the folio number, carrying on from the film's chapters (VII – XIII).

| | Folio | What happens |
|:---:|:---|:---|
| **VII** | The register | The screen burns white, and the house's register of visitors is lying there. Red ink strikes out the nine names one by one. Line 10 is empty. In the margin: *you are the tenth.* |
| **VIII** | The newspaper | *The Ashgrove Evening Herald*, March 1931, lands big and settles: a **family of four vanishes**. A red pen circles the open door and the lit window, and writes *the door was never closed* and *who lit this?* |
| **IX** | The darkroom | Safelight red. A strip of masking tape in grease pencil: *Roll 7 — Hale. 12 exposed, 4 printed. They came out wrong.* The prints slide past on a wire and develop; on the family portrait, a ring finds **the figure in the doorway behind them**. |
| **X** | The plan | A blueprint draws itself, with the surveyor's title block in the corner. In the margin, a sum in red pencil: **12 + 1 = 13**, the 13 circled hard. The red route of your walk ends in Room 13. Two knocks. |
| **XI** | The witnesses | A police statement, a telegram sent *five days after the family vanished*, a letter home and the keyhole photograph land on the desk. **The same words are underlined in each**, and a red thread pulls tight between them. |
| **XII** | The rules | An index card pinned inside the front door. The same hand writes one rule per scroll. Rule 5, *do not answer*, is struck out: ***It already knows your name.*** Then black: *It has always known.* |
| **XIII** | The door | The doorway from the film, full screen, and a strip torn from the register: line 9 struck out, **line 10 writes itself** with your device's clock (*"You — Wednesday, 5.20 in the evening"*). Come near and two eyes open in the gap. Go in and it **slams**, and you're carried back to the start of the film. |

Nothing is stored or sent; the log only reads your clock.

## What makes it frightening

| Part | How it works |
|:---|:---|
| **The dying lantern** | The film is shown in near-darkness. Your light sputters, and now and then it cuts out for a moment (never faster than about twice a second). When nobody holds it, it wanders. |
| **The figure** | A silhouette drawn in the shader, standing in cold mist in front of the keyhole. It fades in slowly when your light is away and vanishes instantly when the light finds it. |
| **The reflection** | The same figure, upside down in the water, broken up by your ripples. |
| **Eyes and lamps** | Glints placed in the gaps between books; they close as your light approaches. The hall's eight lamps are dimmed one by one. |
| **The eye in the orb** | An iris drawn inside the glass: it follows your light, blinks, and dilates when you touch it. |
| **Fear** | A tension curve through the film drives the breathing darkness at the edges, the split and bent lens, and the sound. |
| **The page notices you** | Stay still for 10 seconds and *you stopped.* appears under your light. Switch tabs and the title becomes *come back…* |
| **Sound** *(off by default)* | Synthesised live: creaking floorboards, breathing close by, a heartbeat that quickens, a rising drone, silence before every scare and then a hit, a broken music box in the library, and the orb whispering when you touch it. |
| **Kind to everyone** | Flicker stays slow (no strobing), nothing is gory, and people who ask their device for reduced motion get a calmer version without the jolts. |

## The look

- **Type, the film:** **IM Fell English**, digitised from type cut in the 1670s. It looks printed, old and slightly uneven: the voice of a house that has kept a secret. The small-caps cut is used for labels.
- **Type, the case file:** a newspaper's **UnifrakturMaguntia** blackletter masthead, **Old Standard TT** for headlines and columns, **Special Elite** for the typewriter, and IM Fell italic for the handwriting.
- **Case file palette:** bone paper `#ece3d0`, red ink `#b3261e`, blueprint blue `#173a68`, safelight red.
- **Palette:** near-black `#07080b`, parchment `#efe3cc`, candle `#ffcf8a`. The film supplies the moonlight blues.
- **Contents:** the six chapters sit at the bottom like a book's contents (I – VI), next to the film's timecode.

## Project map

```
src/
├── App.tsx               the film, then the case file
├── fonts.ts              IM Fell English + SC (Fontsource)
├── styles.css            everything visual
├── hero/
│   ├── AjarHero.tsx      the loop: scroll → film time → frame, light, words, orb
│   ├── config.ts         beat map, chapters, lines, whispers, darkness curve, orb position
│   ├── shaders.ts        the lantern, the figure, the reflection, eyes, the orb's eye, fear, floods, finish
│   ├── Renderer.ts       WebGL2 setup
│   ├── FrameStore.ts     progressive frame loading
│   └── sound.ts          the house and the fear, synthesised
├── archive/
│   ├── Archive.tsx       the case file, the folio bar, the house's hum
│   ├── Burn.tsx          VII — the burn and the register
│   ├── fonts.ts          blackletter, Old Standard TT, Special Elite
│   ├── FrontPage.tsx     VIII — the newspaper and the red pen
│   ├── Darkroom.tsx      IX — the tape and the prints on the wire
│   ├── FloorPlan.tsx     X — the blueprint, the sum, Room 13
│   ├── Witnesses.tsx     XI — the desk and the red thread
│   ├── Rules.tsx         XII — the pinned card
│   ├── FinalDoor.tsx     XIII — line ten, the eyes, the slam
│   └── archive.css       the case file's styles
└── lib/scroll.ts         shared scroll helpers

public/archive/           newspaper photo, family portrait, keyhole, film stills
public/frames/            359 × WebP (desktop 1280px, mobile 720px) + manifest.json
source/film.mp4           the joined film (29.9 s)
source/scenes/            the three Gemini clips: corridor, drowned room, library
```

## Make it yours

| Change | Where |
|:---|:---|
| The lines at each pause | `LINES` in `src/hero/config.ts` |
| How tense each moment is | `TENSION` in `src/hero/config.ts` |
| Where the scroll gets heavy | `HEAVY` in `src/hero/config.ts` |
| Words hidden in the dark (and what they change into) | `WHISPERS` (`text`, `alt`) in `src/hero/config.ts` |
| Words in the water | `REFLECTION` in `src/hero/config.ts` |
| How dark each moment is | `darkAt()` in `src/hero/config.ts` |
| Pause timing, scroll length | `BEATS`, `TRACK_VH` in `src/hero/config.ts` |
| Title and tagline | `.aj__end` in `src/hero/AjarHero.tsx` |
| The prints in the darkroom | `PRINTS` in `src/archive/Darkroom.tsx` |
| The rooms on the blueprint | `WALLS`, `LABELS` in `src/archive/FloorPlan.tsx` |
| The rules | `RULES` in `src/archive/Rules.tsx` |
| The names in the register | `VISITORS` in `src/archive/Burn.tsx` |

## Credits

| Role | Credit |
|:---|:---|
| **Design & code** | Alok Yadav · [github.com/MVPAlok](https://github.com/MVPAlok) |
| **Film** | Three Gemini clips, each generated from the last frame of the one before, joined without a cut |
| **Photographs** | The house, the family portrait and the keyhole, generated with Gemini |
| **Type** | IM Fell English, IM Fell English SC, UnifrakturMaguntia, Old Standard TT, Special Elite (SIL Open Font License / Apache 2.0) |
#   a j a r - h o u s e  
 