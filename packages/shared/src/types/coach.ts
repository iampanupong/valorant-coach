export type CoachFocus =
  | 'general' | 'aim' | 'positioning' | 'economy' | 'agent-pool'

export interface CoachRequest {
  readonly focus:      CoachFocus
  readonly matchCount: number
}

export type CoachEvent =
  | { readonly type: 'meta';  readonly data: { readonly promptVersion: string } }
  | { readonly type: 'token'; readonly data: { readonly text: string } }
  | { readonly type: 'done';  readonly data: { readonly totalTokens: number; readonly finishReason: string } }
  | { readonly type: 'error'; readonly data: { readonly code: string; readonly message: string } }
