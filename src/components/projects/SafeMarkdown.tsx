import { MDXRemote } from "next-mdx-remote/rsc";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { disableRawHtmlInMarkdown } from "@/lib/markdown-safety";
import { resolveSafeUrl } from "@/lib/urls";
import { MermaidDiagram } from "./MermaidDiagram";

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  return "";
}

function SafeAnchor(props: ComponentPropsWithoutRef<"a">) {
  const safe = resolveSafeUrl(props.href, { allowRelative: true });
  if (!safe) {
    return <span className="text-muted">{props.children}</span>;
  }
  return (
    <a
      href={safe.href}
      target={safe.isExternal ? "_blank" : undefined}
      rel={safe.isExternal ? "noopener noreferrer" : undefined}
      className="text-primary underline decoration-accent-blue decoration-2 underline-offset-4 hover:text-accent-blue"
    >
      {props.children}
    </a>
  );
}

function SafePre(props: ComponentPropsWithoutRef<"pre">) {
  const child = props.children as
    | { props?: { className?: string; children?: ReactNode } }
    | undefined;
  const className = child?.props?.className ?? "";

  if (className.includes("language-mermaid")) {
    const code = extractText(child?.props?.children);
    return <MermaidDiagram chart={code} />;
  }

  return (
    <pre className="my-4 overflow-x-auto rounded-xl border border-hud bg-elevated p-4 font-mono text-xs leading-relaxed text-primary">
      {props.children}
    </pre>
  );
}

export async function SafeMarkdown({ source }: { source: string }) {
  const sanitized = disableRawHtmlInMarkdown(source);

  return (
    <div className="space-y-4 text-sm leading-relaxed text-primary/90 sm:text-base">
      <MDXRemote
        source={sanitized}
        options={{
          mdxOptions: { format: "md" },
          blockJS: true,
          blockDangerousJS: true,
        }}
        components={{
          h2: (p) => (
            <h2 className="mt-6 font-heading text-xl font-semibold text-primary">
              {p.children}
            </h2>
          ),
          h3: (p) => (
            <h3 className="mt-4 font-heading text-lg font-semibold text-primary">
              {p.children}
            </h3>
          ),
          p: (p) => <p className="leading-relaxed text-primary/90">{p.children}</p>,
          ul: (p) => (
            <ul className="list-disc space-y-1.5 pl-5 text-primary/90">
              {p.children}
            </ul>
          ),
          ol: (p) => (
            <ol className="list-decimal space-y-1.5 pl-5 text-primary/90">
              {p.children}
            </ol>
          ),
          blockquote: (p) => (
            <blockquote className="border-l-2 border-accent-gold pl-4 italic text-muted">
              {p.children}
            </blockquote>
          ),
          code: (p) => (
            <code
              className={
                p.className
                  ? p.className
                  : "rounded bg-elevated px-1.5 py-0.5 font-mono text-[0.85em] text-accent-blue"
              }
            >
              {p.children}
            </code>
          ),
          pre: SafePre,
          a: SafeAnchor,
          img: () => null,
        }}
      />
    </div>
  );
}
