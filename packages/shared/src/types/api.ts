export interface ApiSuccess<T> {
  readonly data: T
}

export interface ApiError {
  readonly error: {
    readonly code:     string
    readonly message:  string
    readonly details?: Readonly<Record<string, unknown>>
  }
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

export const isApiError = <T>(r: ApiResponse<T>): r is ApiError =>
  'error' in r
