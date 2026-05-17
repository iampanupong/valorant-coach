import type { RankTier, GameMode } from '@vc/shared'

// Competitive tier numbers from Riot API → RankTier
// tiers 0-2 = Unranked/Unknown, 3-5 = Iron, 6-8 = Bronze, 9-11 = Silver,
// 12-14 = Gold, 15-17 = Platinum, 18-20 = Diamond, 21-22 = Ascendant,
// 23-24 = Immortal, 25-27 = Radiant (acts as single tier)
export const COMPETITIVE_TIER_MAP: Record<number, RankTier> = {
  0: 'UNRANKED', 1: 'UNRANKED', 2: 'UNRANKED',
  3: 'IRON', 4: 'IRON', 5: 'IRON',
  6: 'BRONZE', 7: 'BRONZE', 8: 'BRONZE',
  9: 'SILVER', 10: 'SILVER', 11: 'SILVER',
  12: 'GOLD', 13: 'GOLD', 14: 'GOLD',
  15: 'PLATINUM', 16: 'PLATINUM', 17: 'PLATINUM',
  18: 'DIAMOND', 19: 'DIAMOND', 20: 'DIAMOND',
  21: 'ASCENDANT', 22: 'ASCENDANT', 23: 'ASCENDANT',
  24: 'IMMORTAL', 25: 'IMMORTAL', 26: 'IMMORTAL',
  27: 'RADIANT',
}

// Division within tier (tier % 3 → 1-indexed position, 0 for top-tier ranks)
export function getTierDivision(tier: number): 1 | 2 | 3 | null {
  if (tier <= 2 || tier >= 24) return null // Unranked, Immortal+
  const div = ((tier - 3) % 3) + 1
  return div as 1 | 2 | 3
}

// Queue IDs from Riot API → our GameMode
export const QUEUE_MODES: Record<string, GameMode> = {
  competitive: 'competitive',
  unrated: 'unrated',
  spikerush: 'spike-rush',
  deathmatch: 'deathmatch',
  ggteam: 'spike-rush',
  onefa: 'spike-rush',
  swiftplay: 'swiftplay',
  custom: 'custom',
  newmap: 'unrated',
}

// Agent character IDs (UUID) → display names
// Populated from Riot Data Dragon; falls back to raw UUID in mapper
export const AGENT_NAMES: Record<string, string> = {
  '5f8d3a7f-467c-6f26-88d6-a7a09a0cdcff': 'Brimstone',
  '6f2a04ca-43e0-be17-7f36-b3908627744d': 'Viper',
  '117ed9e3-49f3-6512-3ccf-0cada7e3823b': 'Omen',
  '320b2a48-4d9b-a075-30f1-1f93a9b638fa': 'Killjoy',
  'eb93336a-449b-9c1b-0a54-a891f7921d69': 'Cypher',
  'a3bfb853-43b2-7238-a4f1-ad90e9e46bcc': 'Reyna',
  '95b78ed7-4637-86d9-7e41-71ba8c293152': 'Sage',
  '7f94d92c-4234-0a36-9646-3a87eb8b5c89': 'Phoenix',
  '0e38b510-41a8-5780-5e8f-568b2a4f2d6c': 'Jett',
  '1e58de9c-4950-5125-93e9-a0aee9f98746': 'Raze',
  '5f8d3a7f-467c-6f26-88d6-a7a09a0cdcf0': 'Breach',
  '8e253930-4c05-31dd-1b6c-968525494517': 'Sova',
  '41fb69c1-4189-7b37-f117-bcaf1e96f1bf': 'Astra',
  'add6443a-41bd-e414-f6ad-e58d267f4e95': 'KAY/O',
  '22697054-9524-4ea7-9436-2d7ceaa0d626': 'Chamber',
  'bb2a4828-46eb-8cd1-e765-15848195d751': 'Neon',
  'dade69b4-4f5a-8528-247b-219e5a1facd6': 'Fade',
  '95b78ed7-4637-86d9-7e41-71ba8c293153': 'Harbor',
  'e370fa57-4757-3604-3648-499e1f642d3f': 'Gekko',
  'cc8b64c8-4b25-4ff9-6e7f-37b4da43d235': 'Deadlock',
  '0e38b510-41a8-5780-5e8f-568b2a4f2d6d': 'Iso',
  '1dbf2edd-4729-0984-3115-daa5eed44993': 'Clove',
  '8e253930-4c05-31dd-1b6c-968525494518': 'Tejo',
  '7f94d92c-4234-0a36-9646-3a87eb8b5c8a': 'Vyse',
  '95b78ed7-4637-86d9-7e41-71ba8c293154': 'Waylay',
}

// Map IDs (UUID path from Riot API) → display names
export const MAP_NAMES: Record<string, string> = {
  '/Game/Maps/Ascent/Ascent': 'Ascent',
  '/Game/Maps/Duality/Duality': 'Bind',
  '/Game/Maps/Foxtrot/Foxtrot': 'Breeze',
  '/Game/Maps/Canyon/Canyon': 'Fracture',
  '/Game/Maps/Port/Port': 'Haven',
  '/Game/Maps/Triad/Triad': 'Haven',
  '/Game/Maps/Jam/Jam': 'Lotus',
  '/Game/Maps/Pitt/Pitt': 'Pearl',
  '/Game/Maps/Bonsai/Bonsai': 'Split',
  '/Game/Maps/Juliett/Juliett': 'Sunset',
  '/Game/Maps/Infinity/Infinity': 'Abyss',
}
