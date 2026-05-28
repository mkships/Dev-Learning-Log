import { format, parseISO, subDays, eachDayOfInterval, isSameDay } from "date-fns";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface HeatmapProps {
  data?: { date: string; count: number }[];
}

export function Heatmap({ data = [] }: HeatmapProps) {
  // Generate last 364 days (52 weeks * 7 days)
  const today = new Date();
  const startDate = subDays(today, 364);
  const days = eachDayOfInterval({ start: startDate, end: today });

  // Group into weeks
  const weeks: Date[][] = [];
  let currentWeek: Date[] = [];
  
  days.forEach((day) => {
    currentWeek.push(day);
    if (currentWeek.length === 7 || isSameDay(day, today)) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  const getIntensity = (count: number) => {
    if (count === 0) return "bg-muted/30 border-muted/20";
    if (count === 1) return "bg-primary/20 border-primary/20";
    if (count <= 3) return "bg-primary/50 border-primary/50";
    return "bg-primary border-primary";
  };

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  
  return (
    <div className="w-full overflow-x-auto pb-4">
      <div className="min-w-[700px] flex flex-col gap-2">
        <div className="flex text-xs text-muted-foreground font-mono mb-1">
          {months.map((m, i) => (
            <div key={i} className="flex-1 text-left">{m}</div>
          ))}
        </div>
        <div className="flex gap-1">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {week.map((day, dIdx) => {
                const dayStr = format(day, "yyyy-MM-dd");
                const dayData = data.find(d => d.date === dayStr);
                const count = dayData?.count || 0;
                
                return (
                  <Tooltip key={dIdx}>
                    <TooltipTrigger asChild>
                      <div 
                        className={cn(
                          "w-3 h-3 rounded-[2px] border",
                          getIntensity(count)
                        )}
                      />
                    </TooltipTrigger>
                    <TooltipContent side="top" className="font-mono text-xs">
                      {count} {count === 1 ? "entry" : "entries"} on {format(day, "MMM d, yyyy")}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
