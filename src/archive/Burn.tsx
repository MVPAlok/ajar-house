import { useRef } from "react";
import { sound } from "../hero/sound";
import { cssVars, useScrollVar } from "../lib/scroll";

/** Everyone who walked the corridor before you. The ones who came out have a time in the last column. */
export const VISITORS = [
  { name: "R. Hale, constable", in: "2 March 1931", out: "11.52 pm" },
  { name: "Thomas Bell, surveyor", in: "11 March 1931", out: "4.10 pm" },
  { name: "Fr. Anselm Doyle", in: "30 Oct. 1931", out: "" },
  { name: "Walter Penrose", in: "9 Jan. 1947", out: "" },
  { name: "June Ashby", in: "21 June 1962", out: "3.03 am" },
  { name: "David Okafor", in: "13 Feb. 1979", out: "" },
  { name: "Lena Varga", in: "2 Nov. 1994", out: "" },
  { name: "Sam Whitlock", in: "31 Oct. 2008", out: "" },
  { name: "— unsigned —", in: "14 March 2019", out: "" },
];

const STRIKE_AT = 0.42, STRIKE_STEP = 0.045;

/** Out of the film's dark the screen burns white, and the register of the house is lying there.
 *  Red ink strikes the names out, one by one. Line ten is empty. */
export function Burn() {
  const ref = useRef<HTMLElement>(null);
  const struck = useRef<boolean[]>([]);
  useScrollVar(ref, "pin", (p) => {
    VISITORS.forEach((_, i) => {
      const at = STRIKE_AT + i * STRIKE_STEP + 0.02;
      if (p > at && !struck.current[i]) { struck.current[i] = true; sound.scratch(); }
      if (p < at - 0.05) struck.current[i] = false;
    });
  });

  return (
    <section ref={ref} id="ar-register" className="ar-burn" aria-label="The register of visitors: nine names, all struck out, and an empty tenth line">
      <div className="ar-burn__stage">
        <div className="rg">
          <div className="rg__page">
            <p className="rg__print">Register of visitors &nbsp;·&nbsp; No. 9, Ashgrove Lane</p>
            <div className="rg__cols" aria-hidden="true">
              <span>No.</span><span>Name</span><span>Entered</span><span>Came out</span>
            </div>
            <ol className="rg__rows">
              {VISITORS.map((v, i) => (
                <li key={i} className="rg__row" style={cssVars({ "--i": i })}>
                  <span className="rg__no">{i + 1}.</span>
                  <span className="rg__name">{v.name}<i className="rg__strike" aria-hidden="true" /></span>
                  <span className="rg__date">{v.in}</span>
                  <span className="rg__out">{v.out}</span>
                </li>
              ))}
              <li className="rg__row rg__row--you">
                <span className="rg__no">10.</span>
                <span className="rg__name" />
                <span className="rg__date" />
                <span className="rg__out" />
              </li>
            </ol>
          </div>
          <p className="rg__margin">you are<br />the tenth.</p>
        </div>
      </div>
    </section>
  );
}
