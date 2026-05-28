import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, entriesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/stats", async (req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const oneYearAgo = new Date(today);
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const heatmapRows = await db.execute(sql`
    SELECT
      DATE(created_at AT TIME ZONE 'UTC') AS date,
      COUNT(*) AS count
    FROM entries
    WHERE created_at >= ${oneYearAgo.toISOString()}
    GROUP BY DATE(created_at AT TIME ZONE 'UTC')
    ORDER BY date ASC
  `);

  const heatmap = (heatmapRows.rows as Array<{ date: string; count: string }>).map((row) => ({
    date: String(row.date).substring(0, 10),
    count: parseInt(String(row.count), 10),
  }));

  const dateSet = new Set(heatmap.map((d) => d.date));

  const todayStr = today.toISOString().split("T")[0];
  const todayEntry = heatmap.find((d) => d.date === todayStr);
  const todayCount = todayEntry ? todayEntry.count : 0;

  let currentStreak = 0;
  const checkDate = new Date(today);
  while (true) {
    const ds = checkDate.toISOString().split("T")[0];
    if (dateSet.has(ds)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  const allDates = [...dateSet].sort();
  let longestStreak = 0;
  let runStreak = 0;
  let prevDate: Date | null = null;
  for (const ds of allDates) {
    const d = new Date(ds + "T00:00:00Z");
    if (prevDate) {
      const diff = (d.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
      if (diff === 1) {
        runStreak++;
      } else {
        runStreak = 1;
      }
    } else {
      runStreak = 1;
    }
    if (runStreak > longestStreak) longestStreak = runStreak;
    prevDate = d;
  }

  const totalResult = await db.execute(sql`SELECT COUNT(*) AS count FROM entries`);
  const totalEntries = parseInt(String((totalResult.rows[0] as { count: string }).count), 10);

  const tagsResult = await db.execute(sql`
    SELECT UNNEST(tags) AS tag, COUNT(*) AS cnt
    FROM entries
    GROUP BY tag
    ORDER BY cnt DESC
    LIMIT 10
  `);
  const topTags = (tagsResult.rows as Array<{ tag: string }>).map((r) => r.tag);

  res.json({
    currentStreak,
    longestStreak,
    totalEntries,
    todayCount,
    heatmap,
    topTags,
  });
});

router.get("/tags", async (_req, res): Promise<void> => {
  const result = await db.execute(sql`
    SELECT DISTINCT UNNEST(tags) AS tag
    FROM entries
    ORDER BY tag ASC
  `);
  const tags = (result.rows as Array<{ tag: string }>).map((r) => r.tag);
  res.json(tags);
});

export default router;
