import { describe, it, expect } from "vitest";
import { clusterNewsItems, type ClusterableItem } from "@/lib/pipeline/dedupe";

function item(overrides: Partial<ClusterableItem> & { id: string; title: string }): ClusterableItem {
  return {
    publishedAt: new Date("2026-09-13T10:00:00Z"),
    fetchedAt: new Date("2026-09-13T10:05:00Z"),
    ...overrides,
  };
}

describe("clusterNewsItems", () => {
  it("merges differently-worded reports of the same event into one cluster", () => {
    const items = [
      item({
        id: "1",
        title: "Egypt raises fuel prices for the third time this year",
        excerpt:
          "The Ministry of Finance announced a fuel price increase effective immediately, citing global oil price pressure.",
      }),
      item({
        id: "2",
        title: "Egypt hikes fuel prices again amid global oil pressure",
        excerpt:
          "Cairo raised fuel prices on Thursday for the third time in 2026, the finance ministry said.",
      }),
    ];

    const clusters = clusterNewsItems(items);
    expect(clusters).toHaveLength(1);
    expect(clusters[0]).toHaveLength(2);
  });

  it("keeps genuinely unrelated stories in separate clusters", () => {
    const items = [
      item({ id: "1", title: "Central Bank of Egypt holds interest rate at 27.25%" }),
      item({ id: "2", title: "Suez Canal Authority reports higher transit revenue" }),
      item({ id: "3", title: "Elsewedy Electric wins solar power plant contract" }),
    ];

    const clusters = clusterNewsItems(items);
    expect(clusters).toHaveLength(3);
  });

  it("does not merge similar-sounding stories reported weeks apart", () => {
    const items = [
      item({
        id: "1",
        title: "Egypt raises fuel prices",
        publishedAt: new Date("2026-01-01T10:00:00Z"),
        fetchedAt: new Date("2026-01-01T10:00:00Z"),
      }),
      item({
        id: "2",
        title: "Egypt raises fuel prices",
        publishedAt: new Date("2026-09-01T10:00:00Z"),
        fetchedAt: new Date("2026-09-01T10:00:00Z"),
      }),
    ];

    const clusters = clusterNewsItems(items);
    expect(clusters).toHaveLength(2);
  });

  it("handles an empty list", () => {
    expect(clusterNewsItems([])).toEqual([]);
  });

  it("clusters three-plus sources reporting the same event (the '20 sources -> 1 event' case)", () => {
    const items = [
      item({ id: "1", title: "CBE holds overnight rate at 27.25 percent" }),
      item({ id: "2", title: "Central Bank of Egypt keeps rate unchanged at 27.25%" }),
      item({ id: "3", title: "Egypt central bank holds rates steady at 27.25 percent" }),
    ];
    const clusters = clusterNewsItems(items);
    expect(clusters).toHaveLength(1);
    expect(clusters[0]).toHaveLength(3);
  });
});
