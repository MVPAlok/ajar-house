import { useRef } from "react";
import { sound } from "../hero/sound";
import { useScrollVar } from "../lib/scroll";

/** A — The Ashgrove Evening Herald, 3 March 1931. Red ink finds what the paper missed. */
export function FrontPage() {
  const ref = useRef<HTMLElement>(null);
  const scratched = useRef([false, false]);
  useScrollVar(ref, "pass", (p) => {
    // the pen scratches as each circle is drawn
    [0.42, 0.55].forEach((at, i) => {
      if (p > at && !scratched.current[i]) { scratched.current[i] = true; sound.scratch(); }
      if (p < at - 0.1) scratched.current[i] = false;
    });
  });

  return (
    <section ref={ref} id="ar-herald" className="fp">
      <article className="fp__sheet">
        <div className="fp__top">
          <span>Vol. XLII · No. 61</span>
          <span>Tuesday, March 3, 1931</span>
          <span>Price two cents</span>
        </div>
        <h2 className="fp__mast">The Ashgrove Evening Herald</h2>
        <p className="fp__motto">“All the news of the county, without fear or favour”</p>

        <h3 className="fp__head">Family of four vanishes from house on Ashgrove Lane</h3>
        <p className="fp__deck">Front door found standing open — lamp still burning in the hall — no sign of a struggle</p>

        <div className="fp__lead">
          <figure className="fp__photo">
            <img src="/archive/house-halftone.webp" alt="Halftone newspaper photograph of a tall Victorian house, its front door ajar" />
            {/* the red ink: what the editor didn't see */}
            <svg className="fp__ink" viewBox="0 0 1000 667" preserveAspectRatio="none" aria-hidden="true">
              <path className="fp__circle fp__circle--door" pathLength={1} d="M430 330 C 455 300, 512 305, 522 350 C 534 410, 516 458, 470 460 C 420 462, 402 412, 408 362 C 412 332, 440 318, 474 322" />
              <path className="fp__circle fp__circle--window" pathLength={1} d="M488 112 C 498 94, 530 98, 536 122 C 542 150, 528 172, 506 172 C 482 172, 472 148, 478 124 C 482 110, 496 104, 512 106" />
              <path className="fp__arrow" pathLength={1} d="M650 318 C 610 322, 566 336, 530 362 M530 362 L 540 342 M530 362 L 552 360" />
            </svg>
            <span className="fp__note fp__note--door">the door was never closed</span>
            <span className="fp__note fp__note--window">who lit this?</span>
          </figure>
          <div className="fp__side">
            <p className="fp__kicker">Special to the Herald</p>
            <p>
              <b>ASHGROVE, March 3.</b> — Mr. and Mrs. Henry Pryce and their two young children have not been seen since
              Sunday evening, when a neighbour observed the family on their porch, “dressed as if for church.”
            </p>
            <p>
              Constable R. Hale, called to the house at a quarter to midnight on Monday, found the front door open “about a
              hand's width” and an oil lamp lit in the hall. Supper was laid. Nothing had been taken.
            </p>
            <p className="fp__pull">“The lamp had been lit recently. Somebody had trimmed the wick.”</p>
          </div>
        </div>

        <div className="fp__cols">
          <p>
            The house, built in 1889 and empty for some years before the Pryces took it last spring, has a reputation among
            older residents that this paper does not care to repeat. Neighbours describe it as “a quiet house, too quiet,”
            and more than one declined to give a name.
          </p>
          <p>
            The constable's report notes the door of the upstairs study was found locked from the inside, and that the
            wood around its keyhole was “badly marked.” The key has not been recovered. A search of the cellar was
            begun on Monday night and halted, he says, “on account of the stairs.”
          </p>
          <p>
            Anyone with information is asked to contact the county office. Residents are reminded that the house is
            private property, and that the front door is to be left <em>as it was found.</em>
          </p>
        </div>
        <p className="fp__caption">The house on Ashgrove Lane, photographed the morning after. Herald staff photograph.</p>
      </article>
    </section>
  );
}
