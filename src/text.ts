export interface Span {
  start: number;
  end: number;
  text: string;
}

export const stripAccents = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export const words = (s: string) =>
  stripAccents(s)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

/** Sentences with their offsets. Keeps "U.S.", "e.g." and "3.5" in one piece. */
export function sentences(text: string): Span[] {
  const out: Span[] = [];
  const re = /(?:[^.!?\n]|\.(?=\d)|(?<=\b(?:U|S|U\.S|e|i|e\.g|i\.e|vs|approx|Inc|Ltd|Sr|Jr|St))\.)+(?:[.!?]+|\n|$)/g;
  for (const m of text.matchAll(re)) {
    const lead = m[0].length - m[0].trimStart().length;
    const body = m[0].trim();
    if (body) out.push({ start: m.index + lead, end: m.index + lead + body.length, text: body });
  }
  return out;
}

/** The set of three-word runs in a text. Copies share almost all of them, rewrites share few. */
export function trigrams(s: string): Set<string> {
  const w = words(s);
  const out = new Set<string>();
  for (let i = 0; i + 3 <= w.length; i++) out.add(w.slice(i, i + 3).join(" "));
  return out;
}

export function overlap(a: Set<string>, b: Set<string>): { jaccard: number; contained: number } {
  if (!a.size || !b.size) return { jaccard: 0, contained: 0 };
  let shared = 0;
  for (const x of a) if (b.has(x)) shared++;
  return { jaccard: shared / (a.size + b.size - shared), contained: shared / Math.min(a.size, b.size) };
}
