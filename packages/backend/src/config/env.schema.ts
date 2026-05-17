import { z } from 'zod'

const REGIONS = ['ap', 'na', 'eu', 'kr', 'latam', 'br'] as const
const AUTH_MODES = ['dev', 'production'] as const

// Coerces empty-string env vars ("KEY=") to undefined before validation
const optionalUrl = z.preprocess(
  v => (v === '' ? undefined : v),
  z.string().url().optional(),
)

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().positive().default(3001),
    CORS_ORIGIN: z.string().url(),

    AUTH_MODE: z.enum(AUTH_MODES).default('dev'),

    RIOT_API_KEY: z.string().min(1),
    RIOT_REGION: z.enum(REGIONS).default('ap'),

    // RSO — only required when AUTH_MODE=production
    RIOT_RSO_CLIENT_ID: z.preprocess(v => (v === '' ? undefined : v), z.string().optional()),
    RIOT_RSO_CLIENT_SECRET: z.preprocess(v => (v === '' ? undefined : v), z.string().optional()),
    RIOT_RSO_REDIRECT_URI: optionalUrl,
    RIOT_RSO_AUTH_URL: optionalUrl,
    RIOT_RSO_TOKEN_URL: optionalUrl,

    JWT_SECRET: z.string().min(32),
    JWT_EXPIRY: z.string().default('7d'),
    SESSION_COOKIE_NAME: z.string().default('vc_session'),

    GEMINI_API_KEY: z.string().min(1),
    GEMINI_MODEL: z.string().default('gemini-2.5-flash'),

    REDIS_URL: optionalUrl,
  })
  .superRefine((data, ctx) => {
    if (data.AUTH_MODE === 'production') {
      const rsoFields = [
        'RIOT_RSO_CLIENT_ID',
        'RIOT_RSO_CLIENT_SECRET',
        'RIOT_RSO_REDIRECT_URI',
        'RIOT_RSO_AUTH_URL',
        'RIOT_RSO_TOKEN_URL',
      ] as const
      for (const field of rsoFields) {
        if (!data[field]) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `${field} is required when AUTH_MODE=production`,
            path: [field],
          })
        }
      }
    }
  })

export type AppConfig = z.infer<typeof envSchema>
