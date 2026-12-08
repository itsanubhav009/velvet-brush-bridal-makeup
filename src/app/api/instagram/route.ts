import { connection } from "next/server"
import { looks } from "@/lib/looks"
import { photo } from "@/lib/photos"

/**
 * Instagram Graph API adapter for the looks grid.
 * With INSTAGRAM_TOKEN (and optionally INSTAGRAM_USER_ID) set, returns the studio's recent media;
 * otherwise, and on any API error, falls back to the seed looks so the gallery always renders.
 */
export async function GET() {
  await connection()
  const token = process.env.INSTAGRAM_TOKEN
  const user = process.env.INSTAGRAM_USER_ID ?? "me"
  if (token) {
    try {
      const url = `https://graph.instagram.com/${user}/media?fields=id,caption,media_type,media_url,permalink,thumbnail_url,timestamp&limit=18&access_token=${encodeURIComponent(token)}`
      const res = await fetch(url, { next: { revalidate: 900 } })
      if (res.ok) {
        const json = (await res.json()) as { data?: { id: string; caption?: string; media_type: string; media_url: string; thumbnail_url?: string; permalink: string; timestamp: string }[] }
        const items = (json.data ?? []).filter((m) => m.media_type !== "VIDEO" || m.thumbnail_url)
        if (items.length) {
          return Response.json({
            mode: "live",
            posts: items.map((m) => ({ id: m.id, src: m.thumbnail_url ?? m.media_url, caption: m.caption ?? "", permalink: m.permalink, timestamp: m.timestamp })),
          })
        }
      }
    } catch {
      /* fall through to seed data */
    }
  }
  return Response.json({
    mode: "demo",
    posts: looks.map((l) => ({ id: l.id, src: photo(l.photoKey).src, caption: l.caption, permalink: null, timestamp: null })),
  })
}
