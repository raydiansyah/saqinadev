"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";

type State = { svg: string } | { error: true } | null;

/**
 * Draws a ```mermaid block as an SVG. The library is loaded only when a page has a diagram,
 * and runs in strict mode (no HTML or click handlers from the diagram text). If the text does
 * not parse, the source is shown as plain code instead of an empty gap.
 */
export function MermaidDiagram({ chart }: { chart: string }) {
  const t = useTranslations("docs");
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [state, setState] = useState<State>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "dark",
          fontFamily: "inherit",
        });
        const { svg } = await mermaid.render(id, chart);
        if (live) setState({ svg });
      } catch {
        // mermaid leaves a stray error node in the body when a render fails.
        document.getElementById(`d${id}`)?.remove();
        if (live) setState({ error: true });
      }
    })();
    return () => {
      live = false;
    };
  }, [chart, id]);

  if (state && "error" in state)
    return (
      <figure>
        <figcaption className="mb-1 text-xs text-subtle-foreground">{t("diagramError")}</figcaption>
        <pre>
          <code>{chart}</code>
        </pre>
      </figure>
    );
  if (!state)
    return (
      <div
        role="img"
        aria-label={t("diagramLoading")}
        className="h-24 animate-pulse rounded-md bg-surface-raised"
      />
    );
  return (
    <div
      role="img"
      aria-label={t("diagram")}
      className="mermaid-diagram overflow-x-auto rounded-md border border-border bg-surface p-4 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG produced by mermaid in strict mode
      dangerouslySetInnerHTML={{ __html: state.svg }}
    />
  );
}
