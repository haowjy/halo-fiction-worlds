import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/** No raw HTML, embedded media, or executable URLs from model/file content. */
export function MarkdownText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn("prose-text markdown-text text-foreground", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-link">
              {children}
            </a>
          ),
          img: ({ alt }) => <span className="text-muted-foreground">{alt || "Image"}</span>,
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
