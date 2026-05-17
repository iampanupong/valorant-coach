export type Region = 'ap' | 'na' | 'eu' | 'kr' | 'latam' | 'br'

export type RankTier =
  | 'IRON' | 'BRONZE' | 'SILVER' | 'GOLD'
  | 'PLATINUM' | 'DIAMOND' | 'ASCENDANT'
  | 'IMMORTAL' | 'RADIANT' | 'UNRANKED'

export interface Rank {
  readonly tier:     RankTier
  readonly division: 1 | 2 | 3 | null // null for IMMORTAL+, RADIANT, and UNRANKED
  readonly rr:       number            // 0–100
}

export interface PlayerProfile {
  readonly gameName:     string
  readonly tagLine:      string
  readonly region:       Region
  readonly accountLevel: number
  readonly currentRank:  Rank
  readonly peakRank:     Rank | null
  readonly lastUpdated:  string // ISO 8601
}
