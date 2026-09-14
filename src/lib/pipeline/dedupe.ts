/// Groups raw NewsItems that report the same underlying event so the
/// pipeline creates ONE IntelligenceEvent with N sources instead of N
/// duplicate stories (spec §35). Pure, DB-free — easy to unit test.
///
/// This is a title-similarity + date-proximity heuristic (Jaccard on
/// normalized title tokens, unioned across the cluster as it grows,
/// within a 3-day window). It's intentionally cheap: an LLM-judged
/// dedupe pass would cost one AI call per *pair* of candidate items,
/// which fights the §34 cost-control requirement directly. Ambiguous
/// near-duplicates the heuristic misses just become two published
/// events — imperfect, but recoverable by an admin, and documented as a
/// Phase 2 upgrade (an LLM tie-breaker only for borderline scores) in
/// ROADMAP.md.

export interface ClusterableItem {
  id: string;
  title: string;
  excerpt?: string | null;
  publishedAt: Date | null;
  fetchedAt: Date;
}

// Headlines for the same event routinely use different words ("raises"
// vs. "hikes", "third time this year" vs. "again") — title tokens alone
// under-match. Folding in the excerpt (unweighted, title tokens counted
// once) catches more true duplicates without a much higher false-merge
// rate; see tests/unit/dedupe.test.ts for the calibration case.
const SIMILARITY_THRESHOLD = 0.22;
const MAX_DATE_GAP_MS = 3 * 24 * 60 * 60 * 1000;
const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "will", "has",
  "have", "are", "was", "were", "its", "into", "over", "after", "amid",
  "said", "says", "will", "on", "in", "to", "of", "by",
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9؀-ۿ\s]/g, " ")
      .split(/\s+/)
      // Numbers (rates, percentages, dollar/EGP amounts, years) are kept
      // even when short — a matching "27.25" is a strong same-event
      // signal in financial/business news and short-word filtering would
      // otherwise throw it away.
      .filter((t) => (t.length > 2 || /^\d+$/.test(t)) && !STOPWORDS.has(t))
  );
}

function tokenizeItem(item: Pick<ClusterableItem, "title" | "excerpt">): Set<string> {
  const combined = tokenize(item.title);
  if (item.excerpt) {
    for (const t of tokenize(item.excerpt)) combined.add(t);
  }
  return combined;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const t of a) if (b.has(t)) intersection++;
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function clusterNewsItems<T extends ClusterableItem>(items: T[]): T[][] {
  const clusters: Array<{ items: T[]; tokens: Set<string>; anchorDate: Date }> = [];

  for (const item of items) {
    const tokens = tokenizeItem(item);
    const itemDate = item.publishedAt ?? item.fetchedAt;

    let best: { cluster: (typeof clusters)[number]; score: number } | null = null;
    for (const cluster of clusters) {
      const dateGap = Math.abs(itemDate.getTime() - cluster.anchorDate.getTime());
      if (dateGap > MAX_DATE_GAP_MS) continue;
      const score = jaccard(tokens, cluster.tokens);
      if (score >= SIMILARITY_THRESHOLD && (!best || score > best.score)) {
        best = { cluster, score };
      }
    }

    if (best) {
      best.cluster.items.push(item);
      for (const t of tokens) best.cluster.tokens.add(t);
    } else {
      clusters.push({ items: [item], tokens, anchorDate: itemDate });
    }
  }

  return clusters.map((c) => c.items);
}
