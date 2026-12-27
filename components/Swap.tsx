import { useId, useLayoutEffect, useRef, useState, type ComponentType } from "react";

type Tool = "scissors" | "clipper";
type Layer = { id: number; value: string; tool: Tool };

type Props = {
  value: string;
  Shape: ComponentType<{ id: string }>;
  tool: Tool;
  path: { x: number; y: number; width: number; height: number; from: number; to: number };
  onMove: (x: number, y: number) => void;
  onEnd: () => void;
};

const sweepTime = 1150;
const fallTime = 1100;
const locks = Array.from({ length: 14 }, (_, index) => index);

function slice(x: number, y: number, from: number, to: number) {
  const points = Array.from({ length: 13 }, (_, index) => {
    const angle = ((from + ((to - from) * index) / 12) * Math.PI) / 180;
    return `L${x + 1200 * Math.cos(angle)} ${y + 1200 * Math.sin(angle)}`;
  });
  return `M${x} ${y} ${points.join(" ")} Z`;
}

function toolAt(path: Props["path"], progress: number) {
  const eased = (1 - Math.cos(Math.PI * progress)) / 2;
  const angle = path.from + (path.to - path.from) * eased;
  const radians = (angle * Math.PI) / 180;
  return { angle, x: path.x + path.width * Math.cos(radians), y: path.y + path.height * Math.sin(radians) };
}

function moveLock(lock: SVGElement, index: number, path: Props["path"], time: number) {
  const birth = (index + 0.5) / locks.length;
  const age = time - birth * sweepTime;
  if (age < 0) {
    lock.style.opacity = "0";
    return;
  }
  const start = toolAt(path, birth);
  const drift = (((index * 37) % 11) - 5) * 0.025 * age;
  const cape = 690 + ((index * 29) % 50);
  const y = Math.min(cape, start.y - age * 0.12 + age * age * 0.0013);
  const turn = index * 47 + (cape - y) * 0.7;
  lock.style.opacity = String(Math.max(0, Math.min(1, (sweepTime + fallTime - time) / 250)));
  lock.style.transform = `translate(${start.x + drift}px, ${y}px) rotate(${turn}deg)`;
}

export function Swap({ value, Shape, tool, path, onMove, onEnd }: Props) {
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, value, tool }]);
  const startTimes = useRef(new Map<number, number>());
  const clips = useRef<SVGDefsElement>(null);
  const cuttings = useRef<SVGGElement>(null);
  const clipId = useId();
  const newest = layers[layers.length - 1];

  if (newest.value !== value) setLayers([...layers, { id: newest.id + 1, value, tool }]);

  useLayoutEffect(() => {
    if (layers.length === 1) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    layers.slice(1).forEach(({ id }) => {
      if (!startTimes.current.has(id)) startTimes.current.set(id, calm ? -Infinity : performance.now());
    });
    let request = 0;

    const draw = (now: number) => {
      const times = layers.map(({ id }) => Math.max(0, now - (startTimes.current.get(id) ?? -Infinity)));
      const places = times.map((time) => toolAt(path, Math.min(1, time / sweepTime)));

      layers.forEach((layer, index) => {
        const from = places[index + 1]?.angle ?? path.from;
        clips.current?.children[index].firstElementChild?.setAttribute(
          "d",
          slice(path.x, path.y, from, places[index].angle),
        );
        if (index === 0) return;

        const time = times[index];
        const progress = Math.min(1, time / sweepTime);
        const { angle, x, y } = places[index];
        const size = Math.min(1, progress * 8, (1 - progress) * 8);
        const [toolShape, ...lockShapes] = cuttings.current?.children[index - 1].children ?? [];
        (toolShape as SVGElement).style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${size})`;
        lockShapes.forEach((lock, number) => moveLock(lock as SVGElement, number, path, time));
      });

      const last = places[places.length - 1];
      if (times[times.length - 1] < sweepTime) onMove(last.x, last.y);
      else onEnd();
      return times.findLastIndex((time) => time >= sweepTime + fallTime);
    };

    const next = (now: number) => {
      const finished = draw(now);
      if (finished > 0) setLayers(layers.slice(finished));
      else request = requestAnimationFrame(next);
    };

    draw(performance.now());
    request = requestAnimationFrame(next);
    return () => cancelAnimationFrame(request);
  }, [layers, path, onMove, onEnd]);

  const changing = layers.length > 1;

  return (
    <>
      <defs ref={clips}>
        {changing &&
          layers.map(({ id }) => (
            <clipPath key={id} id={`${clipId}${id}`}>
              <path />
            </clipPath>
          ))}
      </defs>
      {layers.map((layer) => (
        <g key={layer.id} clipPath={changing ? `url(#${clipId}${layer.id})` : undefined}>
          <Shape id={layer.value} />
        </g>
      ))}
      <g ref={cuttings}>
        {layers.slice(1).map((layer) => (
          <g key={layer.id}>
            <g>{layer.tool === "scissors" ? <Scissors /> : <Clipper />}</g>
            {locks.map((index) => (
              <path key={index} className="hair lock" d="M-22 6 C-14 -14 12 -16 24 -2 C10 -6 -6 -2 -22 6 Z" />
            ))}
          </g>
        ))}
      </g>
    </>
  );
}

function Scissors() {
  return (
    <>
      <g className="blade">
        <path className="steel" d="M-34 4 L96 -12 L112 6 L96 12 Z" />
        <path className="handle" d="M100 2 C130 10 142 20 158 32" />
        <ellipse className="handle" cx="186" cy="46" rx="30" ry="21" transform="rotate(24 186 46)" />
      </g>
      <g className="blade other">
        <path className="steel" d="M-34 -4 L96 12 L112 -6 L96 -12 Z" />
        <path className="handle" d="M100 -2 C130 -10 142 -20 158 -32" />
        <ellipse className="handle" cx="186" cy="-46" rx="30" ry="21" transform="rotate(-24 186 -46)" />
      </g>
      <circle className="ink" cx="92" cy="0" r="7" />
    </>
  );
}

function Clipper() {
  return (
    <g className="buzzing">
      <path
        className="steel"
        d="M-14 -34 H16 V34 H-14 L-22 28 L-14 23 L-22 17 L-14 12 L-22 6 L-14 0
          L-22 -6 L-14 -12 L-22 -17 L-14 -23 L-22 -28 Z"
      />
      <path className="ink" d="M14 -40 C70 -44 150 -36 196 -28 C214 -24 214 24 196 28 C150 36 70 44 14 40 Z" />
      <rect className="switch" x="70" y="-9" width="58" height="18" rx="9" />
    </g>
  );
}
