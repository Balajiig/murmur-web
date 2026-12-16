import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { Container } from "@/components/marketing/container";
import { getLegalDocument, type LegalSlug } from "@/lib/legal";
import { extractHeadings, type Heading } from "@/lib/markdown-headings";

function buildComponents(headings: Heading[]): Components {
  const idByLine = new Map(headings.map((h) => [h.line, h.id]));
  return {
    // The page already has an h1, so a `#` in the file becomes an h2.
    h1: ({ children }) => <h2>{children}</h2>,
    h2: ({ node, children }) => (
      <h2 id={idByLine.get(node?.position?.start.line ?? -1)}>{children}</h2>
    ),
    table: ({ children }) => (
      <div
        className="overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label="Table"
      >
        <table>{children}</table>
      </div>
    ),
  };
}

export function LegalPage({ slug }: { slug: LegalSlug }) {
  const { title, lastUpdated, body } = getLegalDocument(slug);
  const headings = body ? extractHeadings(body) : [];

  return (
    <Container className="py-16 sm:py-24">
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl leading-tight tracking-display text-balance sm:text-5xl">
          {title}
        </h1>
        {lastUpdated && (
          <p className="mt-4 text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        )}
      </header>
      <div className="mt-12 gap-16 lg:grid lg:grid-cols-[minmax(0,48rem)_minmax(0,1fr)]">
        {body ? (
          <article className="legal-prose max-w-3xl min-w-0">
            <Markdown
              remarkPlugins={[remarkGfm]}
              components={buildComponents(headings)}
            >
              {body}
            </Markdown>
          </article>
        ) : (
          <p className="max-w-3xl rounded-xl border bg-muted p-6 text-muted-foreground">
            The text of this page has not been published yet.
          </p>
        )}
        {headings.length > 0 && (
          <aside className="hidden lg:block">
            <nav
              aria-label="On this page"
              className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pb-4 text-sm"
            >
              <h2 className="font-semibold">On this page</h2>
              <ul className="mt-3 space-y-2.5 border-l pl-4">
                {headings.map((heading) => (
                  <li key={heading.id}>
                    <a
                      href={`#${heading.id}`}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}
      </div>
    </Container>
  );
}
