import data from "./photos.data.json"

export type Photo = { id: string; key: string; src: string; width: number; height: number; alt: string; credit: string; url: string; kind: "look" | "detail" | "kit" }

/**
 * Pexels photos (Pexels licence), resized to 1600px.
 * These are stock photographs, not the studio's own work: Velvet Brush is a sample business,
 * so the gallery says so rather than passing them off as past clients.
 */
export const photos = data as Photo[]
const byKey = new Map(photos.map((p) => [p.key, p]))
export const photo = (key: string): Photo => byKey.get(key) ?? photos[0]
export const byKind = (kind: Photo["kind"]) => photos.filter((p) => p.kind === kind)
