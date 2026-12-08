import { photo } from "./photos"

/** Seed gallery posts, shaped like an Instagram feed. The Graph API adapter replaces these when configured. */
export type Look = {
  id: string
  photoKey: string
  caption: string
  tags: string[]
  /** Days before "today" the post went up, so the feed always looks current. */
  daysAgo: number
  likes: number
  comments: number
}

export const looks: Look[] = [
  { id: "vb-101", photoKey: "bride-lipstick", caption: "Soft satin skin and a warm rose lip for a Palm Beach ceremony. Lashes kept light so the eyes still read as hers.", tags: ["bridal", "soft glam"], daysAgo: 2, likes: 412, comments: 23 },
  { id: "vb-102", photoKey: "glitter-eyes", caption: "A fine glitter wash across the lid for a New Year's Eve party look. Pressed on, not swept, so nothing travels.", tags: ["party", "glitter"], daysAgo: 5, likes: 388, comments: 17 },
  { id: "vb-103", photoKey: "bride-getting-ready", caption: "Morning light in Paddington. We start with skin and work outwards, always.", tags: ["bridal", "behind the scenes"], daysAgo: 8, likes: 521, comments: 31 },
  { id: "vb-104", photoKey: "eyeshadow-application", caption: "Building a soft smoke in four shades. Blended with a clean brush between each one.", tags: ["technique", "soft glam"], daysAgo: 11, likes: 276, comments: 12 },
  { id: "vb-105", photoKey: "bouquet-babys-breath", caption: "Baby's breath and a bare-lip finish. Not every bride wants colour and that is completely fine.", tags: ["bridal", "natural"], daysAgo: 14, likes: 455, comments: 26 },
  { id: "vb-106", photoKey: "eyeliner-close", caption: "A fine liner drawn into the lash line rather than over it. Reads as thicker lashes, not a wing.", tags: ["technique", "natural"], daysAgo: 17, likes: 301, comments: 14 },
  { id: "vb-107", photoKey: "brushes-dried-flowers", caption: "Everything washed, dried and laid out the night before. Twelve brushes per bride, no sharing between faces.", tags: ["hygiene", "behind the scenes"], daysAgo: 20, likes: 198, comments: 8 },
  { id: "vb-108", photoKey: "mascara-close", caption: "Two coats, wiggled at the root. Most of the lash effect is here, before any individuals go on.", tags: ["technique", "lashes"], daysAgo: 23, likes: 264, comments: 11 },
  { id: "vb-109", photoKey: "bouquet-stairs", caption: "Roses and ranunculus from the florist next door. We match lip tones to the bouquet more often than you would think.", tags: ["detail", "bridal"], daysAgo: 26, likes: 342, comments: 19 },
  { id: "vb-110", photoKey: "lipsticks-three", caption: "Three rose tones that suit almost everyone: a blue-based pink, a true rose and a warm brick.", tags: ["kit", "lips"], daysAgo: 29, likes: 221, comments: 9 },
  { id: "vb-111", photoKey: "artist-eyeshadow-kit", caption: "Mixing a custom shade for a bridesmaid with warmer undertones. Nothing comes straight from the pan.", tags: ["technique", "behind the scenes"], daysAgo: 33, likes: 310, comments: 15 },
  { id: "vb-112", photoKey: "bride-robe-veil", caption: "The quiet twenty minutes before the photographer arrives. We plan the timeline so this always exists.", tags: ["bridal", "behind the scenes"], daysAgo: 36, likes: 489, comments: 28 },
  { id: "vb-113", photoKey: "swatches-on-arm", caption: "Swatching foundation along the jaw in daylight, never under a ring light. The wrong undertone shows up in photos.", tags: ["technique", "skin"], daysAgo: 39, likes: 187, comments: 6 },
  { id: "vb-114", photoKey: "glitter-palette", caption: "Pressed glitters for formals. Applied with a flat brush and a dab of medium so they stay put all night.", tags: ["party", "glitter"], daysAgo: 42, likes: 253, comments: 10 },
  { id: "vb-115", photoKey: "rings-on-bouquet", caption: "Rings before the ceremony. The last thing we do is a lip blot and a kit for the bag.", tags: ["detail", "bridal"], daysAgo: 45, likes: 367, comments: 21 },
  { id: "vb-116", photoKey: "brushes-jar", caption: "Studio brushes dry upside down overnight so water never sits in the ferrule.", tags: ["hygiene", "kit"], daysAgo: 48, likes: 164, comments: 7 },
  { id: "vb-117", photoKey: "flatlay-shoes-rings", caption: "A full flat lay for the photographer while we finish the bridal party. Small thing, saves them fifteen minutes.", tags: ["detail", "behind the scenes"], daysAgo: 51, likes: 298, comments: 13 },
  { id: "vb-118", photoKey: "palette-wooden", caption: "The neutral palette that does most of the work. Everything else is an accent.", tags: ["kit"], daysAgo: 54, likes: 176, comments: 5 },
]

export const allTags = [...new Set(looks.flatMap((l) => l.tags))].sort()
export const lookWithPhoto = (l: Look) => ({ ...l, photo: photo(l.photoKey) })
