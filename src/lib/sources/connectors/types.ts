export interface RawFetchedItem {
  title: string;
  url: string;
  excerpt: string | null;
  author: string | null;
  publishedAt: Date | null;
  language: string;
}

export interface SourceConnectorInput {
  id: string;
  name: string;
  rssUrl: string | null;
  apiEndpoint: string | null;
  language: string;
}

export interface SourceConnector {
  readonly name: string;
  fetch(source: SourceConnectorInput): Promise<RawFetchedItem[]>;
}
