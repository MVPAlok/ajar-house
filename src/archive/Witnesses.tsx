import { useEffect, useRef } from "react";
import { sound } from "../hero/sound";

/** Three people wrote it down, years apart, without knowing each other. A red thread joins the line they all wrote. */
export function Witnesses() {
  const ref = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<SVGPathElement>(null);
  const pinsRef = useRef<SVGGElement>(null);

  // the documents land on the desk as you reach them; once all three are down, the thread is pulled tight
  useEffect(() => {
    const root = ref.current!;
    let landed = 0, timer = 0;
    const io = new IntersectionObserver(
      (list) => list.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        if (e.target.classList.contains("wt__letter")) window.setTimeout(() => sound.scratch(), 1400);
        if (e.target.querySelector(".wt__hit")) landed++;
        if (landed === 3) timer = window.setTimeout(() => { root.classList.add("is-strung"); sound.scratch(); }, 1500);
        io.unobserve(e.target);
      }),
      { threshold: 0.3 },
    );
    root.querySelectorAll(".wt__doc").forEach((d) => io.observe(d));
    return () => { io.disconnect(); clearTimeout(timer); };
  }, []);

  // the thread follows the underlined words while the section is on screen
  useEffect(() => {
    let raf = 0, on = false;
    const draw = () => {
      raf = on ? requestAnimationFrame(draw) : 0;
      const board = boardRef.current, path = threadRef.current, pins = pinsRef.current;
      if (!board || !path || !pins) return;
      const b = board.getBoundingClientRect();
      const pts = [...board.querySelectorAll<HTMLElement>(".wt__hit")].map((el) => {
        const r = el.getBoundingClientRect();
        return [r.left + r.width * 0.5 - b.left, r.bottom - b.top + 6];
      });
      if (pts.length < 2) return;
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const sag = Math.min(120, Math.hypot(x1 - x0, y1 - y0) * 0.18);
        d += ` Q${((x0 + x1) / 2).toFixed(1)} ${(Math.max(y0, y1) + sag).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      path.setAttribute("d", d);
      [...pins.children].forEach((c, i) => {
        if (!pts[i]) return;
        c.setAttribute("cx", pts[i][0].toFixed(1));
        c.setAttribute("cy", pts[i][1].toFixed(1));
      });
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(ref.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={ref} id="ar-witnesses" className="wt" aria-label="Three witnesses wrote the same words">
      <div ref={boardRef} className="wt__board">
        {/* a typed police statement, with the worst of it blacked out */}
        <article className="wt__doc wt__statement">
          <p className="wt__form">Ashgrove County Constabulary · Statement of witness · Form 9</p>
          <p className="wt__typed">
            <b>Name:</b> <span className="wt__redact">██████████</span> &nbsp; <b>Date:</b> 4th March 1931
          </p>
          <p className="wt__typed">
            I was passing the house at about eleven o'clock. The front door was open about a hand's width. There was a lamp
            lit in the hall but nobody holding it. I called out, “Is anyone at home.” Something called back.{" "}
            <span className="wt__hit">It used my name.</span>
          </p>
          <p className="wt__typed">
            I did not go in. I want that written down. <span className="wt__redact">███████ ████ ███ █████████</span> and the
            lamp went out, and I could hear it was standing just inside the door.
          </p>
          <p className="wt__sign">Signed — <span className="wt__redact">████████</span></p>
          <span className="wt__stamp">Not for publication</span>
        </article>

        {/* a telegram, sent five days after the family was last seen */}
        <article className="wt__doc wt__wire">
          <p className="wt__wireHead">
            <span>Post Office Telegraph</span>
            <span>Ashgrove · 6 MR 31 · 2.14 AM</span>
          </p>
          <p className="wt__wireTo">To Mrs R. Alden, 14 Kew Road</p>
          <p className="wt__strips">
            <span>WE ARE ALL QUITE WELL STOP</span>
            <span>DO NOT COME TO THE HOUSE STOP</span>
            <span><b className="wt__hit">IT KNOWS YOUR NAME</b> STOP</span>
            <span>MARGARET</span>
          </p>
        </article>

        {/* exhibit C-4: the study door */}
        <figure className="wt__doc wt__photo">
          <img src="/archive/keyhole.jpg" alt="Evidence photograph: an antique keyhole with deep scratch marks fanning out across the wood" loading="lazy" />
          <figcaption>study door, upstairs — 3.iii.31</figcaption>
          <span className="wt__redNote">the scratches are on the <b>inside</b></span>
        </figure>

        {/* a letter home: it corrects itself as you read */}
        <article className="wt__doc wt__letter">
          <p className="wt__hand">Sunday —</p>
          <p className="wt__hand">Dear Ruth,</p>
          <p className="wt__hand">
            We are settled at last and the house is lovely, only Henry says the cellar stairs have{" "}
            <span className="wt__fix"><s>twelve</s><ins>thirteen</ins></span> steps at night and twelve in the morning.
            Don't laugh.
          </p>
          <p className="wt__hand">
            The children have stopped asking about the{" "}
            <span className="wt__fix"><s>tall man</s><ins>man in the hall</ins></span>. At night{" "}
            <span className="wt__hit">it says our names</span>, one at a time, very kindly.
          </p>
          <p className="wt__hand">
            We leave the front door open now. It is easier than <span className="wt__fix"><s>hearing it knock</s><ins>answering</ins></span>.
          </p>
          <p className="wt__hand wt__hand--sign">— your loving sister, M.</p>
          <p className="wt__postmark">Postmarked 2 March 1931. Delivered the 9th.</p>
        </article>

        {/* the red thread, pinned under the words they all wrote */}
        <svg className="wt__thread" aria-hidden="true">
          <path ref={threadRef} pathLength={1} />
          <g ref={pinsRef}><circle r="6" /><circle r="6" /><circle r="6" /></g>
        </svg>
      </div>
    </section>
  );
}
