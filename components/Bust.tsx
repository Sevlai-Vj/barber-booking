import { Portrait } from "./MiniHead";

type Props = { cut: string; beard: string; person?: string };

export function Barber({ cut, beard, person }: Props) {
  return (
    <g className={person}>
      <path className="shade" d="M226 480 H374 V680 H226 Z" />
      <path className="coat" d="M226 630 C150 650 66 670 36 760 V900 H564 V760 C534 670 450 650 374 630 L300 720 Z" />
      <path className="white" d="M226 626 L300 722 L374 626 L400 652 L322 800 L300 770 L278 800 L200 652 Z" />
      <circle className="ink" cx="300" cy="836" r="9" />
      <path className="ink-line" d="M424 786 H500 M438 786 V758 M455 786 V750 M472 786 V758" />
      <Portrait cut={cut} beard={beard} />
    </g>
  );
}

export function BarberBust(props: Props) {
  return (
    <svg className="barber-bust" viewBox="36 0 528 860" aria-hidden="true">
      <Barber {...props} />
    </svg>
  );
}

export function CustomerBust({ cut, beard, person }: Props) {
  return (
    <svg className={`customer-bust ${person ?? ""}`} viewBox="0 0 600 740" aria-hidden="true">
      <path
        className="shade"
        d="M226 480 H374 V600 C374 640 420 660 460 672 L300 740 L140 672
          C180 660 226 640 226 600 Z"
      />
      <path
        className="cape"
        d="M214 622 C180 668 80 690 -60 704 C-300 722 -1000 726 -2400 726 V4000 H3000 V726
          C1600 726 900 722 660 704 C520 690 420 668 386 622 C352 668 248 668 214 622 Z"
      />
      <path className="collar" d="M210 616 C240 676 360 676 390 616" />
      <Portrait cut={cut} beard={beard} />
    </svg>
  );
}
