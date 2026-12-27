import { Beard, Face, Hair, Mouth, Nose } from "./shapes";

type Props = { cut?: string; beard?: string; eyes?: boolean; person?: string };

export function MiniHead({ cut, beard = "none", eyes = false, person }: Props) {
  const top = cut ? 6 : 140;
  const bottom = beard === "none" && cut ? 590 : 670;

  return (
    <svg
      className={`mini ${person ?? ""}`}
      viewBox={`80 ${top} 440 ${bottom - top}`}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <Portrait cut={cut} beard={beard} eyes={eyes} />
    </svg>
  );
}

export function Portrait({ cut, beard = "none", eyes = true }: Omit<Props, "person">) {
  return (
    <>
      <Face />
      <Nose />
      {eyes && <Mouth happy />}
      {cut && <Hair id={cut} />}
      <Beard id={beard} />
      {eyes && (
        <>
          <path className="ink-line" d="M222 344 C234 330 254 330 266 344 M334 344 C346 330 366 330 378 344" />
          <path className="brow" d="M214 302 C232 288 254 288 270 298 M330 298 C346 288 368 288 386 302" />
        </>
      )}
    </>
  );
}
