import { useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Search, Hash, BookOpen } from "lucide-react";
import { useListEntries, useListTags } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function Entries() {
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined);

  const { data: entries, isLoading: isEntriesLoading } = useListEntries({
    search: search || undefined,
    tag: selectedTag,
  });

  const { data: tags, isLoading: isTagsLoading } = useListTags();

  return (
    <div className="p-6 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Log Entries</h1>
          <p className="text-muted-foreground">Search and filter your knowledge base.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search entries..." 
            className="pl-9 bg-card/50 border-border/50 focus-visible:ring-primary/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-6">
        <div className="hidden md:block w-48 shrink-0">
          <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-4">Filters</h3>
          
          <div className="space-y-1">
            <button
              onClick={() => setSelectedTag(undefined)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                !selectedTag ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              All Entries
            </button>
            
            {isTagsLoading ? (
              <div className="space-y-2 mt-4 px-3">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
            ) : tags?.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`w-full text-left flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
                  selectedTag === tag ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <Hash className="w-3 h-3 opacity-50" />
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-4">
          {isEntriesLoading ? (
            <div className="space-y-4">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
            </div>
          ) : entries && entries.length > 0 ? (
            <div className="flex flex-col gap-6">
              {entries.map((entry, idx) => (
                <Link key={entry.id} href={`/entries/${entry.id}`}>
                  <Card className="group hover:border-primary/50 transition-all duration-300 cursor-pointer bg-card/40 hover:bg-card border-border/40 animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${idx * 50}ms` }}>
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{entry.title}</h3>
                        <span className="text-xs text-muted-foreground font-mono whitespace-nowrap ml-4">
                          {format(new Date(entry.createdAt), "MMM d, yyyy")}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-4 font-mono leading-relaxed opacity-80">
                        {entry.content}
                      </p>
                      {entry.tags && entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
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
            <div className="text-center py-16 px-4 border border-dashed rounded-lg border-border/50 bg-card/20">
              <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground">No entries found</h3>
              <p className="text-muted-foreground text-sm mt-1 mb-6">
                {search || selectedTag 
                  ? "Try adjusting your search or filters." 
                  : "You haven't logged any entries yet."}
              </p>
              {(!search && !selectedTag) && (
                <Link href="/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
                  Create First Entry
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
