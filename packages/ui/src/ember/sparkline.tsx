import { cn } from "../lib/cn";

/** A small line for a series between -1 and 1, with the midline drawn. Describe it with `label`. */
export function Sparkline({
  points,
  label,
  className,
}: {
  points: number[];
  label: string;
  className?: string;
}) {
  if (points.length < 2) return null;
  const width = 200;
  const height = 36;
  const step = width / (points.length - 1);
  const path = points
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)} ${((1 - (p + 1) / 2) * height).toFixed(1)}`,
    )
    .join(" ");
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("h-9 w-full text-iris-ink", className)}
      role="img"
      aria-label={label}
    >
      <line
        x1="0"
        x2={width}
        y1={height / 2}
        y2={height / 2}
        className="stroke-cinder"
        strokeWidth="1"
      />
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
