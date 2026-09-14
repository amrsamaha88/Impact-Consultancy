import Parser from "rss-parser";
import type { RawFetchedItem, SourceConnector, SourceConnectorInput } from "./types";

/// Generic RSS/Atom connector — real and functional, but no seeded
/// Source in this build points isActive+ingestMethod=RSS at a live feed
/// by default (see SOURCE_MANAGEMENT.md for why, and how to turn one
/// on: flip the Source's ingestMethod/isActive and it starts flowing
/// through this connector on the next pipeline run — no code change).
/// We only ever store the excerpt RSS itself provides — never fetch and
/// reproduce the full article (§4: no scraping, no full-text mirroring).
export class RssConnector implements SourceConnector {
  readonly name = "rss";
  private parser = new Parser({ timeout: 15_000 });

  async fetch(source: SourceConnectorInput): Promise<RawFetchedItem[]> {
    if (!source.rssUrl) return [];
    const feed = await this.parser.parseURL(source.rssUrl);
    return (feed.items ?? []).map((item) => ({
      title: item.title?.trim() ?? "(untitled)",
      url: item.link ?? item.guid ?? source.rssUrl!,
      excerpt: truncateExcerpt(item.contentSnippet ?? item.content ?? null),
      author: item.creator ?? item.author ?? null,
      publishedAt: item.isoDate ? new Date(item.isoDate) : null,
      language: source.language,
    }));
  }
}

/// Short factual excerpt only — never the full article body (spec §4).
function truncateExcerpt(text: string | null): string | null {
  if (!text) return null;
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 400 ? clean.slice(0, 400) + "…" : clean;
}
