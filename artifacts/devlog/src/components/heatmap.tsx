import { format } from "date-fns";
import { useState } from "react";

interface HeatmapProps {
  data?: { date: string; count: number }[];
}

const DAYS = ["", "Mon", "", "Wed", "", "Fri", ""];

function getIntensityStyle(
  count: number,
  isFuture: boolean,
  dark: boolean
): { fill: string; stroke: string } {
  if (isFuture) {
    return dark
      ? { fill: "#0d1117", stroke: "#21262d" }
      : { fill: "#f0f4f8", stroke: "#e1e4e8" };
  }
  if (dark) {
    if (count === 0) return { fill: "#161b22", stroke: "#21262d" };
    if (count === 1) return { fill: "#0e4429", stroke: "#0e4429" };
    if (count <= 3) return { fill: "#006d32", stroke: "#006d32" };
    if (count <= 6) return { fill: "#26a641", stroke: "#26a641" };
    return { fill: "#39d353", stroke: "#39d353" };
  }
  if (count === 0) return { fill: "#ebedf0", stroke: "#e1e4e8" };
  if (count === 1) return { fill: "#9be9a8", stroke: "#9be9a8" };
  if (count <= 3) return { fill: "#40c463", stroke: "#40c463" };
  if (count <= 6) return { fill: "#30a14e", stroke: "#30a14e" };
  return { fill: "#216e39", stroke: "#216e39" };
}

export function Heatmap({ data = [] }: HeatmapProps) {
  const [tooltip, setTooltip] = useState<{
    text: string;
    x: number;
    y: number;
    row: number;
  } | null>(null);

  const isDark = document.documentElement.classList.contains("dark");

  const countMap = new Map<string, number>();
  for (const d of data) {
    countMap.set(d.date, d.count);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Start from May 1 of the current year
  const rangeStart = new Date(today.getFullYear(), 4, 1); // May 1

  // Find the Sunday on or before May 1 so weeks align to calendar columns
  const startSunday = new Date(rangeStart);
  startSunday.setDate(rangeStart.getDate() - rangeStart.getDay());

  // Build 53 weekly columns (May → ~end of April next year)
  const weeks: Date[][] = [];
  const cur = new Date(startSunday);
  for (let w = 0; w < 53; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(cur);
      day.setDate(cur.getDate() + d);
      week.push(day);
    }
    weeks.push(week);
    cur.setDate(cur.getDate() + 7);
  }

  // Month labels: based on the first *visible* (>= rangeStart) day in the column
  const monthLabels: string[] = weeks.map((week, i) => {
    // First visible day in this column
    const firstVisible = week.find((d) => d >= rangeStart);
    if (!firstVisible) return "";

    if (i === 0) return format(firstVisible, "MMM");

    // Find first visible day of previous column
    const prevFirstVisible = weeks[i - 1].find((d) => d >= rangeStart);
    if (!prevFirstVisible) return format(firstVisible, "MMM yyyy");

    if (firstVisible.getMonth() !== prevFirstVisible.getMonth()) {
      return format(firstVisible, "MMM");
    }
    return "";
  });

  const cellSize = 11;
  const gap = 3;
  const colWidth = cellSize + gap;
  const labelHeight = 18;
  const dayLabelWidth = 26;
  const totalWidth = dayLabelWidth + weeks.length * colWidth;
  const totalHeight = labelHeight + 7 * colWidth;

  // Tooltip shows above cells except for the top 2 rows where it flips below
  const FLIP_THRESHOLD = 2;

  return (
    <div className="w-full overflow-x-auto pb-2" style={{ position: "relative" }}>
      <svg
        width={totalWidth}
        height={totalHeight}
        style={{ display: "block", fontFamily: "var(--app-font-mono, monospace)", overflow: "visible" }}
      >
        {/* Month labels */}
        {monthLabels.map((label, i) =>
          label ? (
            <text
              key={i}
              x={dayLabelWidth + i * colWidth}
              y={labelHeight - 5}
              fontSize={10}
              fill="currentColor"
              opacity={0.6}
            >
              {label}
            </text>
          ) : null
        )}

        {/* Day-of-week labels (Mon, Wed, Fri) */}
        {DAYS.map((label, row) =>
          label ? (
            <text
              key={row}
              x={0}
              y={labelHeight + row * colWidth + cellSize - 1}
              fontSize={9}
              fill="currentColor"
              opacity={0.5}
            >
              {label}
            </text>
          ) : null
        )}

        {/* Cells */}
        {weeks.map((week, col) =>
          week.map((day, row) => {
            const cx = dayLabelWidth + col * colWidth;
            const cy = labelHeight + row * colWidth;

            // Days before May 1 — show as empty cells to fill the column visually
            if (day < rangeStart) {
              const style = getIntensityStyle(0, true, isDark);
              return (
                <rect
                  key={`${col}-${row}`}
                  x={cx}
                  y={cy}
                  width={cellSize}
                  height={cellSize}
                  rx={2}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={0.5}
                />
              );
            }

            const isFuture = day > today;
            const dateStr = format(day, "yyyy-MM-dd");
            const count = isFuture ? 0 : (countMap.get(dateStr) || 0);
            const style = getIntensityStyle(count, isFuture, isDark);

            return (
              <rect
                key={`${col}-${row}`}
                x={cx}
                y={cy}
                width={cellSize}
                height={cellSize}
                rx={2}
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth={0.5}
                style={{ cursor: isFuture ? "default" : "pointer" }}
                onMouseEnter={(e) => {
                  const svgEl = (e.target as SVGElement).ownerSVGElement!;
                  const container = svgEl.parentElement!;
                  const svgRect = svgEl.getBoundingClientRect();
                  const containerRect = container.getBoundingClientRect();
                  const svgOffsetX = svgRect.left - containerRect.left;
                  const svgOffsetY = svgRect.top - containerRect.top;
                  setTooltip({
                    text: isFuture
                      ? format(day, "MMM d, yyyy")
                      : `${count} ${count === 1 ? "entry" : "entries"} — ${format(day, "MMM d, yyyy")}`,
                    x: svgOffsetX + cx + cellSize / 2,
                    y: svgOffsetY + cy,
                    row,
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
              />
            );
          })
        )}
      </svg>

      {/* Tooltip — flips below for top rows to avoid clipping */}
      {tooltip && (
        <div
          style={{
            position: "absolute",
            left: tooltip.x,
            top:
              tooltip.row < FLIP_THRESHOLD
                ? tooltip.y + cellSize + 6          // below the cell
                : tooltip.y - 6,                   // above the cell
            transform:
              tooltip.row < FLIP_THRESHOLD
                ? "translate(-50%, 0)"              // anchor top of tooltip to computed y
                : "translate(-50%, -100%)",         // anchor bottom of tooltip to computed y
            pointerEvents: "none",
            whiteSpace: "nowrap",
            fontSize: 11,
            padding: "4px 8px",
            borderRadius: 4,
            backgroundColor: isDark ? "#e6edf3" : "#24292f",
            color: isDark ? "#24292f" : "#e6edf3",
            zIndex: 50,
          }}
        >
          {tooltip.text}
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
        <span>Less</span>
        {[0, 1, 3, 5, 7].map((v) => {
          const s = getIntensityStyle(v, false, isDark);
          return (
            <div
              key={v}
              style={{
                width: cellSize,
                height: cellSize,
                borderRadius: 2,
                backgroundColor: s.fill,
                border: `0.5px solid ${s.stroke}`,
                flexShrink: 0,
              }}
            />
          );
        })}
        <span>More</span>
      </div>
    </div>
  );
}
