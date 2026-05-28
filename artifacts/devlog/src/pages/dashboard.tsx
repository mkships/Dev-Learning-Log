import { Link } from "wouter";
import { format } from "date-fns";
import { Flame, BookOpen, Activity, ArrowRight, TerminalSquare } from "lucide-react";
import { useGetStats, useListEntries } from "@workspace/api-client-react";
import { Heatmap } from "@/components/heatmap";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: stats, isLoading: isStatsLoading } = useGetStats();
  const { data: recentEntries, isLoading: isEntriesLoading } = useListEntries({ });

  // Limit recent entries
  const recent = recentEntries?.slice(0, 5) || [];

  return (
    <div className="p-6 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="text-muted-foreground">Your knowledge repository at a glance.</p>
      </div>

      {isStatsLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Current Streak</CardTitle>
              <Flame className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.currentStreak || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.currentStreak === 0 
                  ? "Start building your streak today." 
                  : `Longest streak: ${stats?.longestStreak || 0} days`}
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Entries</CardTitle>
              <BookOpen className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalEntries || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.todayCount || 0} created today
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Top Tags</CardTitle>
              <Activity className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mt-2">
                {stats?.topTags && stats.topTags.length > 0 ? (
                  stats.topTags.slice(0, 3).map(tag => (
                    <span key={tag} className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-md font-mono">
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">No tags yet</span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="border-border/50 bg-card/30">
        <CardHeader>
          <CardTitle className="text-lg">Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {isStatsLoading ? (
            <Skeleton className="w-full h-32" />
          ) : (
            <Heatmap data={stats?.heatmap} />
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Recent Entries</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/entries" className="text-muted-foreground hover:text-primary">
              View all <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
        
        {isEntriesLoading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : recent.length > 0 ? (
          <div className="grid gap-3">
            {recent.map((entry, idx) => (
              <Link key={entry.id} href={`/entries/${entry.id}`}>
                <Card className="group hover:border-primary/50 transition-all duration-300 cursor-pointer bg-card/40 hover:bg-card border-border/40 animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${idx * 100}ms` }}>
                  <CardContent className="p-5 flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold text-lg group-hover:text-primary transition-colors line-clamp-1">{entry.title}</h3>
                      <span className="text-xs text-muted-foreground font-mono whitespace-nowrap ml-4">
                        {format(new Date(entry.createdAt), "MMM d")}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {entry.content}
                    </p>
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {entry.tags.map(tag => (
                          <span key={tag} className="text-xs px-2 py-0.5 rounded-sm bg-muted/50 text-muted-foreground font-mono">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 px-4 border border-dashed rounded-lg border-border/50 bg-card/20">
            <TerminalSquare className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-lg font-medium">No logs yet</h3>
            <p className="text-muted-foreground text-sm mt-1 mb-6">Initialize your knowledge base by creating your first entry.</p>
            <Button asChild>
              <Link href="/new">Create Entry</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
