import type { IngestMethod } from "@prisma/client";
import { RssConnector } from "./rss-connector";
import type { SourceConnector } from "./types";

const rss = new RssConnector();

/// MANUAL and LICENSED_FEED sources aren't auto-fetched — MANUAL means an
/// admin/editor enters items by hand (e.g. a source with no public feed);
/// LICENSED_FEED is a placeholder for a paid news-API integration this
/// build doesn't include a key for (see SOURCE_MANAGEMENT.md). API isn't
/// wired to a generic connector yet either, since every provider's shape
/// differs — add one under connectors/ and register it here.
export function getConnectorFor(ingestMethod: IngestMethod): SourceConnector | null {
  switch (ingestMethod) {
    case "RSS":
      return rss;
    default:
      return null;
  }
}
