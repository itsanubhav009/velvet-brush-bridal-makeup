/** On-location travel, priced by distance band from the Surry Hills studio. Sample figures. */
export type Zone = { id: string; name: string; suburbs: string[]; km: string; fee: number }

export const zones: Zone[] = [
  { id: "studio", name: "At the studio", suburbs: ["Surry Hills"], km: "—", fee: 0 },
  { id: "inner", name: "Inner Sydney", suburbs: ["Surry Hills", "Paddington", "Redfern", "Darlinghurst", "Newtown", "Glebe", "Pyrmont", "CBD"], km: "0–8 km", fee: 60 },
  { id: "east", name: "Eastern suburbs & Inner West", suburbs: ["Bondi", "Coogee", "Randwick", "Double Bay", "Balmain", "Leichhardt", "Marrickville"], km: "8–18 km", fee: 110 },
  { id: "north", name: "North Shore & Northern Beaches", suburbs: ["Mosman", "Manly", "Chatswood", "Lane Cove", "Dee Why", "Avalon"], km: "18–35 km", fee: 180 },
  { id: "greater", name: "Greater Sydney", suburbs: ["Parramatta", "Hills District", "Sutherland Shire", "Penrith"], km: "35–60 km", fee: 260 },
  { id: "regional", name: "Hunter Valley, Southern Highlands & South Coast", suburbs: ["Pokolbin", "Bowral", "Berry", "Kiama"], km: "60 km+", fee: 420 },
]
export const zoneById = (id: string) => zones.find((z) => z.id === id)
