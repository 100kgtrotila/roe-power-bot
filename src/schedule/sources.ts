export const SOURCES = {
  roe: {
    storageId: 1,
    name: "Рівнеобленерго",
    region: "Рівненщина",
    url: "https://www.roe.vsei.ua/disconnections",
  },
  hoe: {
    storageId: 2,
    name: "Хмельницькобленерго",
    region: "Хмельниччина",
    url: "https://hoe.com.ua/page/pogodinni-vidkljuchennja",
  },
} as const;

export type SourceId = keyof typeof SOURCES;
export const DEFAULT_SOURCE: SourceId = "roe";

export function isSourceId(value: string | undefined): value is SourceId {
  return value !== undefined && Object.hasOwn(SOURCES, value);
}

export function sourceLease(sourceId: SourceId): string {
  return sourceId === DEFAULT_SOURCE
    ? "source-refresh"
    : `source-refresh:${sourceId}`;
}
