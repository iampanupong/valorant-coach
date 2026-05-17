import { Injectable } from '@nestjs/common'
import { Logger } from 'nestjs-pino'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { ConfigService } from '@nestjs/config'
import type { AppConfig } from '../config/config.module'
import { GeminiApiError } from '../common/errors'

export type StreamChunk =
  | { readonly kind: 'token'; readonly text: string }
  | { readonly kind: 'done'; readonly totalTokens: number; readonly finishReason: string }

@Injectable()
export class GeminiClient {
  private readonly genAI: GoogleGenerativeAI

  constructor(
    private readonly config: ConfigService<AppConfig, true>,
    private readonly logger: Logger,
  ) {
    this.genAI = new GoogleGenerativeAI(config.get('GEMINI_API_KEY', { infer: true }))
  }

  async *streamContent(
    systemInstruction: string,
    userMessage: string,
  ): AsyncGenerator<StreamChunk> {
    const modelName = this.config.get('GEMINI_MODEL', { infer: true })

    const model = this.genAI.getGenerativeModel({
      model: modelName,
      systemInstruction,
    })

    try {
      const result = await model.generateContentStream(userMessage)

      for await (const chunk of result.stream) {
        const text = chunk.text()
        if (text) {
          yield { kind: 'token', text }
        }
      }

      const response = await result.response
      const totalTokens = response.usageMetadata?.totalTokenCount ?? 0
      const finishReason = response.candidates?.[0]?.finishReason ?? 'stop'

      yield { kind: 'done', totalTokens, finishReason: finishReason.toLowerCase() }
    } catch (err) {
      this.logger.error({ err }, 'Gemini API error')
      throw new GeminiApiError(`Gemini API failed: ${String(err)}`)
    }
  }
}
