import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { format } from "date-fns";
import { ArrowLeft, Trash2, Edit2, Terminal, Save, X } from "lucide-react";
import { 
  useGetEntry, 
  useUpdateEntry, 
  useDeleteEntry,
  getGetEntryQueryKey,
  getListEntriesQueryKey,
  getGetStatsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { MarkdownContent } from "@/components/markdown-content";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function EntryDetail() {
  const [, params] = useRoute("/entries/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: entry, isLoading } = useGetEntry(id, {
    query: { enabled: !!id, queryKey: getGetEntryQueryKey(id) }
  });

  const updateEntry = useUpdateEntry();
  const deleteEntry = useDeleteEntry();

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editTags, setEditTags] = useState("");

  const startEditing = () => {
    if (entry) {
      setEditTitle(entry.title);
      setEditContent(entry.content);
      setEditTags(entry.tags ? entry.tags.join(", ") : "");
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    const tagsArray = editTags
      ? editTags.split(",").map(t => t.trim()).filter(Boolean)
      : [];

    const payload = {
      title: editTitle,
      content: editContent,
      tags: tagsArray.length > 0 ? tagsArray : undefined,
    };

    console.log("[handleSave] id:", id, "payload:", JSON.stringify(payload));

    try {
      const res = await fetch(`/api/entries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      console.log("[handleSave] response status:", res.status);
      const body = await res.text();
      console.log("[handleSave] response body:", body);
      if (!res.ok) {
        toast({ title: "Failed to save changes", description: `${res.status}: ${body}`, variant: "destructive" });
        return;
      }
      const updated = JSON.parse(body);
      queryClient.setQueryData(getGetEntryQueryKey(id), updated);
      queryClient.invalidateQueries({ queryKey: getListEntriesQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      setIsEditing(false);
      toast({ title: "Entry updated" });
    } catch (err) {
      console.error("[handleSave] fetch error:", err);
      toast({ title: "Failed to save changes", description: err instanceof Error ? err.message : String(err), variant: "destructive" });
    }
  };

  const handleDelete = () => {
    deleteEntry.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEntriesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        toast({ title: "Entry deleted" });
        setLocation("/entries");
      },
      onError: () => {
        toast({ title: "Failed to delete entry", variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 space-y-8">
        <Skeleton className="h-8 w-24" />
        <div className="space-y-4">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="p-6 md:p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold">Entry not found</h1>
        <Button onClick={() => setLocation("/entries")}>Back to Entries</Button>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto animate-in fade-in duration-500">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => setLocation("/entries")}
        className="mb-8 text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to entries
      </Button>

      {isEditing ? (
        <div className="space-y-6">
          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Title</label>
            <Input 
              value={editTitle} 
              onChange={e => setEditTitle(e.target.value)} 
              className="text-2xl font-bold bg-card/50 h-14"
            />
          </div>
          
          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Content</label>
            <Textarea 
              value={editContent} 
              onChange={e => setEditContent(e.target.value)} 
              className="min-h-[400px] font-mono leading-relaxed bg-card/50 p-6 text-sm"
            />
          </div>

          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Tags</label>
            <Input 
              value={editTags} 
              onChange={e => setEditTags(e.target.value)} 
              className="bg-card/50 font-mono"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setIsEditing(false)}>
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
            <Button onClick={handleSave} disabled={updateEntry.isPending}>
              <Save className="w-4 h-4 mr-2" /> Save Changes
            </Button>
          </div>
        </div>
      ) : (
        <article className="space-y-8">
          <header className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">
                {entry.title}
              </h1>
              
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="outline" size="icon" onClick={startEditing}>
                  <Edit2 className="w-4 h-4" />
                </Button>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the entry.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-mono">
              <time dateTime={entry.createdAt}>
                {format(new Date(entry.createdAt), "MMMM d, yyyy 'at' h:mm a")}
              </time>
              
              {entry.tags && entry.tags.length > 0 && (
                <>
                  <span>•</span>
                  <div className="flex gap-2">
                    {entry.tags.map(tag => (
                      <span key={tag} className="text-primary/80">#{tag}</span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </header>

          <div className="bg-card/20 rounded-lg border border-border/30 p-6 text-sm text-foreground/90">
            <MarkdownContent content={entry.content} />
          </div>
        </article>
      )}
    </div>
  );
}
