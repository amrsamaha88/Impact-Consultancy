import crypto from "node:crypto";
import { prisma } from "@/lib/db";
import type { Source } from "@prisma/client";
import { getConnectorFor } from "@/lib/sources/connectors";

export interface IngestResult {
  sourceId: string;
  itemsFound: number;
  itemsNew: number;
  status: "SUCCEEDED" | "FAILED" | "PARTIAL";
  errorMessage?: string;
}

function hashTitle(title: string): string {
  return crypto
    .createHash("sha1")
    .update(title.toLowerCase().replace(/\s+/g, " ").trim())
    .digest("hex");
}

/// Fetches new items for one Source via its connector, stores them as
/// RAW NewsItem rows (deduped against what we already have for this
/// source by URL), and records a SourceFetchLog entry either way — this
/// is what powers the admin "ingestion status / failed sources" view.
export async function ingestSource(source: Source): Promise<IngestResult> {
  const startedAt = new Date();
  const connector = getConnectorFor(source.ingestMethod);

  if (!connector) {
    await prisma.sourceFetchLog.create({
      data: {
        sourceId: source.id,
        startedAt,
        finishedAt: new Date(),
        status: "SUCCEEDED",
        itemsFound: 0,
        itemsNew: 0,
        errorMessage: `No automated connector for ingestMethod=${source.ingestMethod} (manual/licensed source).`,
      },
    });
    return { sourceId: source.id, itemsFound: 0, itemsNew: 0, status: "SUCCEEDED" };
  }

  try {
    const items = await connector.fetch({
      id: source.id,
      name: source.name,
      rssUrl: source.rssUrl,
      apiEndpoint: source.apiEndpoint,
      language: source.language,
    });

    let itemsNew = 0;
    for (const item of items) {
      const result = await prisma.newsItem.upsert({
        where: { sourceId_url: { sourceId: source.id, url: item.url } },
        create: {
          sourceId: source.id,
          title: item.title,
          url: item.url,
          excerpt: item.excerpt,
          author: item.author,
          publishedAt: item.publishedAt,
          language: item.language,
          rawHash: hashTitle(item.title),
          status: "RAW",
        },
        update: {}, // already have it — no-op, keeps its original status
      });
      if (result.status === "RAW" && result.fetchedAt >= startedAt) itemsNew++;
    }

    await prisma.source.update({
      where: { id: source.id },
      data: { lastCheckedAt: new Date() },
    });
    await prisma.sourceFetchLog.create({
      data: {
        sourceId: source.id,
        startedAt,
        finishedAt: new Date(),
        status: "SUCCEEDED",
        itemsFound: items.length,
        itemsNew,
      },
    });
    return { sourceId: source.id, itemsFound: items.length, itemsNew, status: "SUCCEEDED" };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await prisma.sourceFetchLog.create({
      data: {
        sourceId: source.id,
        startedAt,
        finishedAt: new Date(),
        status: "FAILED",
        itemsFound: 0,
        itemsNew: 0,
        errorMessage: message.slice(0, 2000),
      },
    });
    return { sourceId: source.id, itemsFound: 0, itemsNew: 0, status: "FAILED", errorMessage: message };
  }
}
