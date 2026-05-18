import * as React from "react";
import { cn } from "@/apps/Renuity/shadcn/lib/utils";

function Legend({
  data,
}: {
  data: { label: string; color: string; value?: number }[];
}) {
  return (
    <div className="flex flex-wrap gap-3 text-sm">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-2">
          <span
            className="inline-block size-2 rounded-sm"
            style={{ backgroundColor: d.color }}
          />
          <span className="text-muted-foreground">
            {d.label}
            {typeof d.value === "number" ? ` (${d.value})` : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

// Donut chart with percentages + tooltip
export function DonutChart({
  data,
  size = 140,
  className,
  showLegend = false,
}: {
  data: { label: string; value: number; color: string }[];
  size?: number;
  className?: string;
  showLegend?: boolean;
}) {
  const total = data.reduce((a, b) => a + b.value, 0);
  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const [tooltip, setTooltip] = React.useState<{
    x: number;
    y: number;
    label: string;
    value: number;
  } | null>(null);
  const wrapperRef = React.useRef<HTMLDivElement>(null);

  return (
    <div
      ref={wrapperRef}
      className={cn("relative inline-flex flex-col items-center", className)}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        className={cn()}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#eee"
          strokeWidth={10}
        />
        {data.map((d, i) => {
          const frac = total ? d.value / total : 0;
          const len = frac * circumference;
          const el = (
            <circle
              key={d.label + i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={d.color}
              strokeWidth={10}
              strokeDasharray={`${len} ${circumference - len}`}
              strokeDashoffset={-offset}
              onMouseMove={(e) => {
                const rect = (
                  e.target as SVGCircleElement
                ).ownerSVGElement!.getBoundingClientRect();
                setTooltip({
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                  label: d.label,
                  value: d.value,
                });
              }}
              onMouseLeave={() => setTooltip(null)}
            />
          );
          offset += len;
          return el;
        })}
        <text
          x="50%"
          y="50%"
          dominantBaseline="middle"
          textAnchor="middle"
          className="fill-foreground text-sm"
        >
          {total}
        </text>
      </svg>
      {tooltip && (
        <div
          className="pointer-events-none absolute rounded-md bg-background px-2 py-1 text-xs shadow-sm border"
          style={{ left: tooltip.x + 8, top: tooltip.y + 8 }}
        >
          {tooltip.label}: {tooltip.value}
        </div>
      )}
      {showLegend && <Legend data={data} />}
    </div>
  );
}

export function LineChart({
  data,
  className,
  height = 120,
  showLegend = false,
}: {
  data: { label: string; value: number }[];
  className?: string;
  height?: number;
  showLegend?: boolean;
}) {
  const width = 260;
  const max = Math.max(1, ...data.map((d) => d.value));
  const points = data.map((d, i) => {
    const x = (i / Math.max(1, data.length - 1)) * width;
    const y = height - (d.value / max) * height;
    return { x, y };
  });
  const [tooltip, setTooltip] = React.useState<{
    x: number;
    y: number;
    label: string;
    value: number;
  } | null>(null);
  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = (e.target as SVGElement)
      .closest("svg")!
      .getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const idx = Math.round((relX / 260) * (data.length - 1));
    const clamped = Math.max(0, Math.min(data.length - 1, idx));
    const p = points[clamped];
    setTooltip({
      x: p.x,
      y: p.y,
      label: data[clamped].label,
      value: data[clamped].value,
    });
  };

  return (
    <div className={cn("relative inline-flex flex-col", className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        className={cn("stroke-primary")}
        onMouseMove={onMove}
        onMouseLeave={() => setTooltip(null)}
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          points={points.map((p) => `${p.x},${p.y}`).join(" ")}
        />
      </svg>
      {tooltip && (
        <div
          className="pointer-events-none absolute rounded-md bg-background px-2 py-1 text-xs shadow-sm border"
          style={{ left: tooltip.x + 8, top: tooltip.y + 8 }}
        >
          {tooltip.label}: {tooltip.value}
        </div>
      )}
      {showLegend && (
        <Legend
          data={data.map((d) => ({
            label: d.label,
            color: "#c96e31",
            value: d.value,
          }))}
        />
      )}
    </div>
  );
}

export function BarChart({
  data,
  className,
  height = 120,
  showLegend = false,
}: {
  data: { label: string; value: number; color?: string }[];
  className?: string;
  height?: number;
  showLegend?: boolean;
}) {
  const width = 260;
  const max = Math.max(1, ...data.map((d) => d.value));
  const barW = width / (data.length * 1.5);
  const [tooltip, setTooltip] = React.useState<{
    x: number;
    y: number;
    label: string;
    value: number;
  } | null>(null);

  return (
    <div className={cn("relative inline-flex flex-col", className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        className={cn()}
      >
        {data.map((d, i) => {
          const h = (d.value / max) * (height - 10);
          const x = i * barW * 1.5 + 5;
          const y = height - h;
          return (
            <rect
              key={d.label}
              x={x}
              y={y}
              width={barW}
              height={h}
              fill={d.color || "#c96e31"}
              rx={2}
              onMouseMove={(e) => {
                const rect = (
                  e.target as SVGRectElement
                ).ownerSVGElement!.getBoundingClientRect();
                setTooltip({
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                  label: d.label,
                  value: d.value,
                });
              }}
              onMouseLeave={() => setTooltip(null)}
            />
          );
        })}
      </svg>
      {tooltip && (
        <div
          className="pointer-events-none absolute rounded-md bg-background px-2 py-1 text-xs shadow-sm border"
          style={{ left: tooltip.x + 8, top: tooltip.y + 8 }}
        >
          {tooltip.label}: {tooltip.value}
        </div>
      )}
      {showLegend && (
        <Legend
          data={data.map((d) => ({
            label: d.label,
            color: d.color || "#c96e31",
            value: d.value,
          }))}
        />
      )}
    </div>
  );
}
