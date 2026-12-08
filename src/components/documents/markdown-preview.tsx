import { isValidElement } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MermaidDiagram } from "./mermaid-diagram";

/** The `language-xxx` class react-markdown puts on the <code> inside a fenced block. */
const fenceLanguage = (children: unknown) =>
  isValidElement<{ className?: string; children?: unknown }>(children)
    ? /language-(\w+)/.exec(children.props.className ?? "")?.[1]
    : undefined;

/**
 * Renders Markdown without raw HTML (react-markdown escapes it by default). A ```mermaid
 * block is drawn as a diagram.
 */
export default function MarkdownPreview({ content }: { content: string }) {
  return (
    <div className="markdown">
      {/* Tables, task lists and strikethrough, as GitHub writes them. */}
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ children, node: _node, ...rest }) {
            if (fenceLanguage(children) === "mermaid" && isValidElement(children)) {
              const chart = String((children.props as { children?: unknown }).children ?? "");
              return <MermaidDiagram chart={chart.replace(/\n$/, "")} />;
            }
            return <pre {...rest}>{children}</pre>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
