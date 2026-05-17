declare const __brand: unique symbol
type Brand<T, B> = T & { readonly [__brand]: B }

export type Puuid   = Brand<string, 'Puuid'>
export type MatchId = Brand<string, 'MatchId'>
export type AgentId = Brand<string, 'AgentId'>
export type MapId   = Brand<string, 'MapId'>
