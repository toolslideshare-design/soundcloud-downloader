"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { cn } from "@/lib/utils";

type MarkdownPreviewProps = {
  content: string;
  className?: string;
};

export function MarkdownPreview({ content, className }: MarkdownPreviewProps) {
  return (
    <div
      className={cn(
        "blog-markdown-preview h-full overflow-y-auto rounded-xl border border-border/60 bg-background/40 p-5 sm:p-6",
        className,
      )}
    >
      {content.trim() ? (
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw]}
          components={{
            h1: ({ children }) => (
              <h1 className="mb-4 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                {children}
              </h1>
            ),
            h2: ({ children }) => (
              <h2 className="mb-3 mt-8 text-xl font-semibold tracking-tight text-foreground md:text-2xl">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="mb-2 mt-6 text-lg font-semibold text-foreground">
                {children}
              </h3>
            ),
            h4: ({ children }) => (
              <h4 className="mb-2 mt-5 text-base font-semibold text-foreground">
                {children}
              </h4>
            ),
            p: ({ children }) => (
              <p className="mb-4 leading-7 text-muted-foreground">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="mb-4 list-disc space-y-2 pl-6 text-muted-foreground">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="mb-4 list-decimal space-y-2 pl-6 text-muted-foreground">
                {children}
              </ol>
            ),
            blockquote: ({ children }) => (
              <blockquote className="mb-4 border-l-4 border-primary/40 pl-4 italic text-muted-foreground">
                {children}
              </blockquote>
            ),
            hr: () => <hr className="my-8 border-border/60" />,
            a: ({ href, children }) => (
              <a
                href={href}
                className="font-medium text-primary underline-offset-4 hover:underline"
                target={href?.startsWith("http") ? "_blank" : undefined}
                rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
              >
                {children}
              </a>
            ),
            img: ({ src, alt }) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={alt ?? ""}
                className="my-4 max-w-full rounded-xl border border-border/60"
              />
            ),
            code: ({ className, children }) => {
              const isBlock = className?.includes("language-");
              if (isBlock) {
                return (
                  <code className="block overflow-x-auto rounded-xl bg-muted/50 p-4 font-mono text-sm text-foreground">
                    {children}
                  </code>
                );
              }
              return (
                <code className="rounded bg-muted/50 px-1.5 py-0.5 font-mono text-sm text-foreground">
                  {children}
                </code>
              );
            },
            pre: ({ children }) => (
              <pre className="mb-4 overflow-x-auto rounded-xl bg-muted/50 p-4">
                {children}
              </pre>
            ),
            table: ({ children }) => (
              <div className="mb-4 overflow-x-auto">
                <table className="w-full border-collapse text-sm">{children}</table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border border-border/60 bg-muted/40 px-3 py-2 text-left font-semibold text-foreground">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="border border-border/60 px-3 py-2 text-muted-foreground">
                {children}
              </td>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      ) : (
        <p className="text-sm text-muted-foreground">
          Start writing to see a live preview.
        </p>
      )}
    </div>
  );
}
