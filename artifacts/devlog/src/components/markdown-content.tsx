import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface MarkdownContentProps {
  content: string;
  className?: string;
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  return (
    <div className={cn("markdown-body", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Fenced + inline code blocks
          code({ className: cls, children, ...props }) {
            const isBlock = cls?.startsWith("language-");
            const lang = cls?.replace("language-", "") ?? "";
            const code = String(children).replace(/\n$/, "");
            if (isBlock) {
              return (
                <div className="my-4 rounded-lg overflow-hidden border border-border">
                  {lang && (
                    <div className="flex items-center justify-between px-4 py-1.5 bg-muted border-b border-border">
                      <span className="text-xs font-mono text-muted-foreground">{lang}</span>
                    </div>
                  )}
                  <pre className="overflow-x-auto bg-[#f6f8fa] dark:bg-[#161b22] p-4 m-0">
                    <code
                      className="text-sm font-mono text-[#24292f] dark:text-[#e6edf3] leading-relaxed"
                      {...props}
                    >
                      {code}
                    </code>
                  </pre>
                </div>
              );
            }
            return (
              <code
                className="px-1.5 py-0.5 rounded text-sm font-mono bg-[#f6f8fa] dark:bg-[#161b22] text-[#cf222e] dark:text-[#ff7b72] border border-border/60"
                {...props}
              >
                {children}
              </code>
            );
          },

          // Headings
          h1({ children }) {
            return <h1 className="text-2xl font-bold mt-8 mb-3 pb-2 border-b border-border">{children}</h1>;
          },
          h2({ children }) {
            return <h2 className="text-xl font-semibold mt-6 mb-3 pb-1 border-b border-border/50">{children}</h2>;
          },
          h3({ children }) {
            return <h3 className="text-lg font-semibold mt-5 mb-2">{children}</h3>;
          },

          // Paragraph
          p({ children }) {
            return <p className="leading-relaxed mb-4 last:mb-0">{children}</p>;
          },

          // Lists
          ul({ children }) {
            return <ul className="list-disc list-inside mb-4 space-y-1 pl-2">{children}</ul>;
          },
          ol({ children }) {
            return <ol className="list-decimal list-inside mb-4 space-y-1 pl-2">{children}</ol>;
          },
          li({ children }) {
            return <li className="text-sm leading-relaxed">{children}</li>;
          },

          // Blockquote
          blockquote({ children }) {
            return (
              <blockquote className="border-l-4 border-primary/40 pl-4 my-4 text-muted-foreground italic">
                {children}
              </blockquote>
            );
          },

          // Strong / emphasis
          strong({ children }) {
            return <strong className="font-semibold">{children}</strong>;
          },
          em({ children }) {
            return <em className="italic">{children}</em>;
          },

          // Horizontal rule
          hr() {
            return <hr className="my-6 border-border" />;
          },

          // Links
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline underline-offset-2 hover:opacity-80"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
