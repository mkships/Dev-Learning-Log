import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateEntry, getListEntriesQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Terminal, Send } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title is too long"),
  content: z.string().min(1, "Content is required"),
  tags: z.string().optional(),
});

export default function NewEntry() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createEntry = useCreateEntry();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      tags: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const tagsArray = values.tags
      ? values.tags.split(",").map(t => t.trim()).filter(Boolean)
      : [];

    createEntry.mutate({
      data: {
        title: values.title,
        content: values.content,
        tags: tagsArray.length > 0 ? tagsArray : undefined,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEntriesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        toast({
          title: "Entry logged",
          description: "Your knowledge has been captured.",
        });
        setLocation("/");
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to log entry.",
          variant: "destructive",
        });
      }
    });
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-primary/10 rounded-md">
          <Terminal className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Entry</h1>
          <p className="text-muted-foreground">Document a new concept, fix, or discovery.</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Title</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g. Setting up Drizzle with Neon" 
                    className="text-lg bg-card/50 border-border/50 h-12 focus-visible:ring-primary/20" 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Content</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Write down what you learned..." 
                    className="min-h-[300px] resize-y font-mono text-sm leading-relaxed bg-card/50 border-border/50 focus-visible:ring-primary/20 p-4" 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Tags (comma separated)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g. database, drizzle, setup" 
                    className="bg-card/50 border-border/50 font-mono text-sm focus-visible:ring-primary/20"
                    {...field} 
                  />
                </FormControl>
                <FormDescription>
                  Helps you find this entry later.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end pt-4">
            <Button 
              type="submit" 
              size="lg"
              disabled={createEntry.isPending}
              className="font-mono"
            >
              {createEntry.isPending ? "Committing..." : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Commit Entry
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
