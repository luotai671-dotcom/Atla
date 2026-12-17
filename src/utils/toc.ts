export interface HeadingItem {
  depth: number;
  slug: string;
  text: string;
}

export function filterTocHeadings(headings: HeadingItem[] = []): HeadingItem[] {
  return headings.filter((h) => h.depth === 2 || h.depth === 3);
}
