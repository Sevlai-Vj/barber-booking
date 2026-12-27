"use client";

import { useCallback, useRef } from "react";
import { Beard, Face, Hair, Mouth, Nose } from "./shapes";
import { Swap } from "./Swap";

const aroundHair = { x: 300, y: 330, width: 152, height: 222, from: 150, to: 390 };
const aroundBeard = { x: 300, y: 400, width: 132, height: 200, from: -45, to: 225 };

export function Head({ cut, beard, happy }: { cut: string; beard: string; happy: boolean }) {
  const pupils = useRef<SVGGElement>(null);
  const brows = useRef<SVGGElement>(null);

  const lookAt = useCallback((x: number, y: number) => {
    const distance = Math.hypot(x - 300, y - 340);
    const right = ((x - 300) / distance) * 11;
    const down = ((y - 340) / distance) * 9;
    if (pupils.current) pupils.current.style.transform = `translate(${right}px, ${down}px)`;
    if (brows.current) brows.current.style.transform = "translateY(-13px)";
  }, []);

  const relax = useCallback(() => {
    if (pupils.current) pupils.current.style.transform = "none";
    if (brows.current) brows.current.style.transform = "none";
  }, []);

  return (
    <svg className="head" viewBox="0 0 600 760" role="img" aria-label="Drawing of a customer in the barber's chair">
      <path
        className="shade"
        d="M226 480 H374 V600 C374 640 420 660 460 672 L300 740 L140 672 C180 660 226 640 226 600 Z"
      />
      <path
        className="cape"
        d="M214 622 C180 668 80 690 -60 704 C-300 722 -1000 726 -2400 726 V3000 H3000 V726
          C1600 726 900 722 660 704 C520 690 420 668 386 622 C352 668 248 668 214 622 Z"
      />
      <path
        className="fold"
        d="M222 650 C168 900 60 1200 -160 1700 L-40 1700 C90 1300 190 1000 222 650 Z
          M378 650 C432 900 540 1200 760 1700 L640 1700 C510 1300 410 1000 378 650 Z
          M150 678 C-60 860 -330 1020 -760 1140 L-560 1190 C-240 1060 10 900 150 678 Z
          M450 678 C660 860 930 1020 1360 1140 L1160 1190 C840 1060 590 900 450 678 Z"
      />
      <path className="collar" d="M210 616 C240 676 360 676 390 616" />
      <g>
        <Face />
        <path className="crease" d="M206 392 C220 404 244 406 262 398 M338 398 C356 406 380 404 394 392" />
        <g className="eyes">
          <ellipse className="white" cx="238" cy="354" rx="31" ry="22" />
          <ellipse className="white" cx="362" cy="354" rx="31" ry="22" />
          <g ref={pupils} className="pupils">
            <circle className="ink" cx="240" cy="354" r="11" />
            <circle className="ink" cx="360" cy="354" r="11" />
          </g>
          <path className="shade" d="M203 350 C206 322 270 322 273 350 C250 340 226 340 203 350 Z" />
          <path className="shade" d="M327 350 C330 322 394 322 397 350 C374 340 350 340 327 350 Z" />
          <path className="ink-line" d="M203 351 C226 339 250 339 273 350 M327 350 C350 339 374 339 397 351" />
        </g>
        <g ref={brows} className="brows">
          <path className="crease" d="M254 262 C280 254 320 254 346 262" />
          <path className="brow" d="M202 316 C222 298 250 298 274 310" />
          <path className="brow" d="M326 302 C348 284 378 284 400 304" />
        </g>
        <Nose />
        <Mouth happy={happy} />
        <Swap
          value={cut}
          Shape={Hair}
          tool={cut === "buzz" ? "clipper" : "scissors"}
          path={aroundHair}
          onMove={lookAt}
          onEnd={relax}
        />
        <Swap
          value={beard}
          Shape={Beard}
          tool={beard === "none" ? "clipper" : "scissors"}
          path={aroundBeard}
          onMove={lookAt}
          onEnd={relax}
        />
      </g>
    </svg>
  );
}
