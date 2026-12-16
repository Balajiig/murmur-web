export interface Heading {
  id: string;
  text: string;
  /** 1-based line in the markdown, used to match the rendered heading. */
  line: number;
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

/** Collects the `##` headings, skipping fenced code, with ids unique per page. */
export function extractHeadings(markdown: string): Heading[] {
  const used = new Set<string>();
  const headings: Heading[] = [];
  let fence: string | null = null;

  markdown.split(/\r?\n/).forEach((raw, index) => {
    const marker = /^ {0,3}(```|~~~)/.exec(raw)?.[1];
    if (marker) {
      if (fence === null) fence = marker;
      else if (fence === marker) fence = null;
      return;
    }
    const match = fence === null ? /^ {0,3}##[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/.exec(raw) : null;
    if (!match) return;

    const text = match[1]
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\\([\\`*_{}[\]()#+\-.!])/g, "$1")
      .replace(/\*\*|__|[*`]/g, "");
    const base = slugify(text);
    let id = base;
    for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
    used.add(id);
    headings.push({ id, text, line: index + 1 });
  });

  return headings;
}
