import { format } from "date-fns";
import { useState } from "react";

interface HeatmapProps {
  data?: { date: string; count: number }[];
}

const DAYS = ["", "Mon", "", "Wed", "", "Fri", ""];

function getIntensityStyle(count: number, dark: boolean): React.CSSProperties {
  if (dark) {
    if (count === 0) return { backgroundColor: "#161b22", border: "1px solid #21262d" };
    if (count === 1) return { backgroundColor: "#0e4429", border: "1px solid #0e4429" };
    if (count <= 3) return { backgroundColor: "#006d32", border: "1px solid #006d32" };
    if (count <= 6) return { backgroundColor: "#26a641", border: "1px solid #26a641" };
    return { backgroundColor: "#39d353", border: "1px solid #39d353" };
  }
  if (count === 0) return { backgroundColor: "#ebedf0", border: "1px solid #e1e4e8" };
  if (count === 1) return { backgroundColor: "#9be9a8", border: "1px solid #9be9a8" };
  if (count <= 3) return { backgroundColor: "#40c463", border: "1px solid #40c463" };
  if (count <= 6) return { backgroundColor: "#30a14e", border: "1px solid #30a14e" };
  return { backgroundColor: "#216e39", border: "1px solid #216e39" };
}

export function Heatmap({ data = [] }: HeatmapProps) {
  const [tooltip, setTooltip] = useState<{ text: string; x: number; y: number } | null>(null);

  const isDark = document.documentElement.classList.contains("dark");

  const countMap = new Map<string, number>();
  for (const d of data) {
    countMap.set(d.date, d.count);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Align to the Sunday of the current week
  const thisSunday = new Date(today);
  thisSunday.setDate(today.getDate() - today.getDay());

  // Go back 51 weeks to get 52 columns total
  const startSunday = new Date(thisSunday);
  startSunday.setDate(thisSunday.getDate() - 51 * 7);

  // Build 52 weekly columns, each containing 7 Date | null entries (null = future)
  const weeks: (Date | null)[][] = [];
  const cur = new Date(startSunday);
  while (cur <= thisSunday) {
    const week: (Date | null)[] = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(cur);
      day.setDate(cur.getDate() + d);
      week.push(day <= today ? day : null);
    }
    weeks.push(week);
    cur.setDate(cur.getDate() + 7);
  }

  // Build month labels: show month name on the first column that starts in that month
  const monthLabels: string[] = weeks.map((week, i) => {
    const sun = week[0];
    if (!sun) return "";
    if (i === 0) return format(sun, "MMM");
    const prevSun = weeks[i - 1][0];
    if (!prevSun) return "";
    if (sun.getMonth() !== prevSun.getMonth()) return format(sun, "MMM");
    return "";
  });

  const cellSize = 11;
  const gap = 3;
  const colWidth = cellSize + gap;
  const labelHeight = 16;
  const dayLabelWidth = 24;
  const totalWidth = dayLabelWidth + weeks.length * colWidth;
  const totalHeight = labelHeight + 7 * colWidth;

  return (
    <div className="w-full overflow-x-auto pb-2" style={{ position: "relative" }}>
      <svg
        width={totalWidth}
        height={totalHeight}
        style={{ display: "block", fontFamily: "var(--app-font-mono, monospace)" }}
      >
        {/* Month labels */}
        {monthLabels.map((label, i) =>
          label ? (
            <text
              key={i}
              x={dayLabelWidth + i * colWidth}
              y={labelHeight - 4}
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
            if (!day) {
              return (
                <rect
                  key={`${col}-${row}`}
                  x={dayLabelWidth + col * colWidth}
                  y={labelHeight + row * colWidth}
                  width={cellSize}
                  height={cellSize}
                  rx={2}
                  fill="transparent"
                />
              );
            }
            const dateStr = format(day, "yyyy-MM-dd");
            const count = countMap.get(dateStr) || 0;
            const style = getIntensityStyle(count, isDark);
            return (
              <rect
                key={`${col}-${row}`}
                x={dayLabelWidth + col * colWidth}
                y={labelHeight + row * colWidth}
                width={cellSize}
                height={cellSize}
                rx={2}
                fill={style.backgroundColor as string}
                stroke={style.border?.toString().replace("1px solid ", "") as string}
                strokeWidth={0.5}
                style={{ cursor: "pointer" }}
                onMouseEnter={(e) => {
                  const rect = (e.target as SVGElement).getBoundingClientRect();
                  const container = (e.target as SVGElement).closest(".overflow-x-auto")?.getBoundingClientRect();
                  setTooltip({
                    text: `${count} ${count === 1 ? "entry" : "entries"} — ${format(day, "MMM d, yyyy")}`,
                    x: rect.left - (container?.left ?? 0) + cellSize / 2,
                    y: rect.top - (container?.top ?? 0) - 6,
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
              />
            );
          })
        )}
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          style={{
            position: "absolute",
            left: tooltip.x,
            top: tooltip.y,
            transform: "translate(-50%, -100%)",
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
          const s = getIntensityStyle(v, isDark);
          return (
            <div
              key={v}
              style={{
                width: cellSize,
                height: cellSize,
                borderRadius: 2,
                backgroundColor: s.backgroundColor as string,
                border: `0.5px solid ${s.border?.toString().replace("1px solid ", "")}`,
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
