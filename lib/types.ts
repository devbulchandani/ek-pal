import { z } from "zod";

export const LANGUAGES = ["en", "hi", "mr", "bn"] as const;
export const LanguageSchema = z.enum(LANGUAGES);
export type Language = z.infer<typeof LanguageSchema>;

export const SPEND_KINDS = ["need", "want", "habit"] as const;
export const SpendKindSchema = z.enum(SPEND_KINDS);
export type SpendKind = z.infer<typeof SpendKindSchema>;

export const CATEGORIES = [
  "food_delivery",
  "quick_commerce",
  "cafe",
  "groceries",
  "shopping",
  "entertainment",
  "travel",
  "health",
  "bills",
  "other",
] as const;
export const CategorySchema = z.enum(CATEGORIES);
export type Category = z.infer<typeof CategorySchema>;

export const OUTCOMES = ["skipped", "paid", "expired"] as const;
export const OutcomeSchema = z.enum(OUTCOMES);
export type Outcome = z.infer<typeof OutcomeSchema>;

export const SOURCES = ["voice", "text"] as const;
export const SourceSchema = z.enum(SOURCES);
export type Source = z.infer<typeof SourceSchema>;

export const MAX_TEXT_CHARS = 500;
export const MAX_GOAL_PAISE = 10_000_000_000;
export const DEFAULT_GOAL_PAISE = 500_000;

export const PauseRecordSchema = z.object({
  id: z.string().min(8).max(80),
  createdAt: z.iso.datetime(),
  merchant: z.string().min(1).max(80),
  amountPaise: z.number().int().positive().max(MAX_GOAL_PAISE),
  category: CategorySchema,
  kind: SpendKindSchema,
  reason: z.string().min(1).max(300),
  ruleId: z.string().min(1).max(40),
  pauseSeconds: z.number().int().min(0).max(3600),
  outcome: OutcomeSchema,
  resolvedAt: z.iso.datetime().optional(),
  source: SourceSchema,
  language: LanguageSchema,
});
export type PauseRecord = z.infer<typeof PauseRecordSchema>;

export const LedgerStateSchema = z.object({
  version: z.literal(1),
  records: z.array(PauseRecordSchema).max(2000),
  goalPaise: z.number().int().min(10_000).max(MAX_GOAL_PAISE),
  language: LanguageSchema,
});
export type LedgerState = z.infer<typeof LedgerStateSchema>;

export const CoachRequestSchema = z.object({
  text: z.string().trim().min(1).max(MAX_TEXT_CHARS),
  language: LanguageSchema,
  localHour: z.number().int().min(0).max(23),
  goalPaise: z
    .number()
    .int()
    .min(10_000)
    .max(MAX_GOAL_PAISE)
    .default(DEFAULT_GOAL_PAISE),
});
export type CoachRequest = z.infer<typeof CoachRequestSchema>;

/**
 * What the language model is allowed to return. It classifies and talks; it
 * never decides the pause length. The rule engine owns that.
 */
export const ModelExtractionSchema = z.object({
  merchant: z.string().trim().min(1).max(80),
  amountPaise: z
    .number()
    .int()
    .positive()
    .max(MAX_GOAL_PAISE)
    .nullable(),
  category: CategorySchema,
  kind: SpendKindSchema,
  reason: z.string().trim().min(1).max(300),
  coachLine: z.string().trim().min(1).max(400),
  confidence: z.number().min(0).max(1),
});
export type ModelExtraction = z.infer<typeof ModelExtractionSchema>;

export const CoachResultSchema = z.object({
  merchant: z.string().min(1).max(80),
  amountPaise: z.number().int().positive().max(MAX_GOAL_PAISE),
  category: CategorySchema,
  kind: SpendKindSchema,
  reason: z.string().min(1).max(300),
  coachLine: z.string().min(1).max(MAX_TEXT_CHARS),
  confidence: z.number().min(0).max(1),
  pauseSeconds: z.number().int().min(0).max(3600),
  ruleId: z.string().min(1).max(40),
  ruleLabel: z.string().min(1).max(120),
  language: LanguageSchema,
  goalPaise: z.number().int().positive().max(MAX_GOAL_PAISE),
  goalImpactPct: z.number().min(0),
  usedFallback: z.boolean(),
  warning: z.string().nullable(),
});
export type CoachResult = z.infer<typeof CoachResultSchema>;

export const VoiceRequestSchema = z.object({
  text: z.string().trim().min(1).max(MAX_TEXT_CHARS),
  language: LanguageSchema,
});
export type VoiceRequest = z.infer<typeof VoiceRequestSchema>;

export const VoiceResponseSchema = z.object({
  audioBase64: z.string().min(16),
  mimeType: z.string().min(1),
  warnings: z.array(z.string()),
  requestId: z.string().nullable(),
  latencyMs: z.number().int().nonnegative(),
  modelTier: z.enum(["latest", "fallback"]),
});
export type VoiceResponse = z.infer<typeof VoiceResponseSchema>;

export const TranscribeResponseSchema = z.object({
  text: z.string().min(1).max(MAX_TEXT_CHARS),
  degraded: z.string().nullable().optional(),
  requestId: z.string().nullable().optional(),
});
export type TranscribeResponse = z.infer<typeof TranscribeResponseSchema>;

export const ApiErrorResponseSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
    retryable: z.boolean(),
  }),
});
export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;

export const ChatCompletionResponseSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string().nullable(),
        }),
      }),
    )
    .min(1),
});

export const TtsResponseSchema = z.object({
  request_id: z.string().nullish(),
  audios: z.array(z.string().min(1)).min(1),
  warnings: z.array(z.string()).nullish(),
});

export const DictateResponseSchema = z.object({
  request_id: z.string().nullish(),
  text: z.string(),
  transcript: z.string().nullish(),
  degraded: z.string().nullish(),
});
